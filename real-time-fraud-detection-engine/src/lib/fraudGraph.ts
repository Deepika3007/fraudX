import { BloomFilter } from "./bloomFilter";
import { GraphNodeData, GraphEdgeData } from "../types";

export interface PathSearchResult {
  connected: boolean;
  path: string[];
  visitedNodes: string[];
  bloomFilterPassed: boolean;
  hopCount: number;
}

export class FraudGraph {
  public adjacencyList: Map<string, string[]>;
  public edgeMetadata: Map<string, { amount: number; isFraud: boolean; hour: number }[]>;
  public bloom: BloomFilter;
  public totalVolumeByNode: Map<string, number>;
  public fraudCountByNode: Map<string, number>;

  constructor(bloomSize: number = 1000) {
    this.adjacencyList = new Map();
    this.edgeMetadata = new Map();
    this.bloom = new BloomFilter(bloomSize);
    this.totalVolumeByNode = new Map();
    this.fraudCountByNode = new Map();
  }

  public addTransaction(
    sender: string,
    receiver: string,
    amount: number = 0,
    isFraud: boolean = false,
    hour: number = 12
  ): void {
    const s = String(sender).trim();
    const r = String(receiver).trim();

    if (!this.adjacencyList.has(s)) {
      this.adjacencyList.set(s, []);
    }
    if (!this.adjacencyList.has(r)) {
      this.adjacencyList.set(r, []);
    }

    this.adjacencyList.get(s)!.push(r);

    // Track edge metadata
    const edgeKey = `${s}->${r}`;
    if (!this.edgeMetadata.has(edgeKey)) {
      this.edgeMetadata.set(edgeKey, []);
    }
    this.edgeMetadata.get(edgeKey)!.push({ amount, isFraud, hour });

    // Track node statistics
    this.totalVolumeByNode.set(s, (this.totalVolumeByNode.get(s) || 0) + amount);
    this.totalVolumeByNode.set(r, (this.totalVolumeByNode.get(r) || 0) + amount);

    if (isFraud) {
      this.fraudCountByNode.set(s, (this.fraudCountByNode.get(s) || 0) + 1);
      this.fraudCountByNode.set(r, (this.fraudCountByNode.get(r) || 0) + 1);
    }

    // Bloom Filter index
    this.bloom.add(s);
    this.bloom.add(r);
  }

  /**
   * Breadth-First Search (BFS) path finder with Bloom Filter fast rejection
   */
  public findConnection(start: string, target: string): PathSearchResult {
    const s = String(start).trim();
    const t = String(target).trim();

    // Fast Bloom Filter membership check
    const startInBloom = this.bloom.contains(s);
    const targetInBloom = this.bloom.contains(t);

    if (!startInBloom || !targetInBloom) {
      return {
        connected: false,
        path: [],
        visitedNodes: [],
        bloomFilterPassed: false,
        hopCount: 0,
      };
    }

    if (s === t) {
      return {
        connected: true,
        path: [s],
        visitedNodes: [s],
        bloomFilterPassed: true,
        hopCount: 0,
      };
    }

    const visited = new Set<string>();
    const parentMap = new Map<string, string>();
    const queue: string[] = [s];
    const visitedOrder: string[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      visitedOrder.push(current);

      if (current === t) {
        // Reconstruct path
        const path: string[] = [];
        let curr: string | undefined = t;
        while (curr) {
          path.unshift(curr);
          curr = parentMap.get(curr);
        }

        return {
          connected: true,
          path,
          visitedNodes: visitedOrder,
          bloomFilterPassed: true,
          hopCount: path.length - 1,
        };
      }

      if (visited.has(current)) continue;
      visited.add(current);

      const neighbors = this.adjacencyList.get(current) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && !parentMap.has(neighbor)) {
          parentMap.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }

    return {
      connected: false,
      path: [],
      visitedNodes: visitedOrder,
      bloomFilterPassed: true,
      hopCount: 0,
    };
  }

  public getGraphData(): { nodes: GraphNodeData[]; edges: GraphEdgeData[] } {
    const nodes: GraphNodeData[] = [];
    const edges: GraphEdgeData[] = [];

    // Calculate in-degrees
    const inDegreeMap = new Map<string, number>();
    for (const [, targets] of this.adjacencyList.entries()) {
      for (const t of targets) {
        inDegreeMap.set(t, (inDegreeMap.get(t) || 0) + 1);
      }
    }

    for (const [nodeId, targets] of this.adjacencyList.entries()) {
      const fraudCount = this.fraudCountByNode.get(nodeId) || 0;
      nodes.push({
        id: nodeId,
        label: nodeId,
        outDegree: targets.length,
        inDegree: inDegreeMap.get(nodeId) || 0,
        isFraudInvolved: fraudCount > 0,
        totalVolume: this.totalVolumeByNode.get(nodeId) || 0,
      });

      for (let i = 0; i < targets.length; i++) {
        const targetId = targets[i];
        const edgeKey = `${nodeId}->${targetId}`;
        const meta = this.edgeMetadata.get(edgeKey)?.[0] || { amount: 500, isFraud: false, hour: 12 };

        edges.push({
          id: `${nodeId}-${targetId}-${i}`,
          source: nodeId,
          target: targetId,
          amount: meta.amount,
          isFraud: meta.isFraud,
          hour: meta.hour,
        });
      }
    }

    return { nodes, edges };
  }
}
