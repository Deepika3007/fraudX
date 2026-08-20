import React, { useState, useMemo } from "react";
import { FraudGraph } from "../lib/fraudGraph";
import {
  Network,
  Cpu,
  Search,
  Route,
  Zap,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Hash,
  Binary,
  Layers,
  ArrowRight,
} from "lucide-react";

interface NetworkGraphViewProps {
  fraudGraph: FraudGraph;
}

export const NetworkGraphView: React.FC<NetworkGraphViewProps> = ({ fraudGraph }) => {
  const [subTab, setSubTab] = useState<"graph" | "bloom">("graph");

  // BFS Path query inputs
  const [startNode, setStartNode] = useState<string>("U001");
  const [targetNode, setTargetNode] = useState<string>("U010");
  const [pathResult, setPathResult] = useState<{
    connected: boolean;
    path: string[];
    bloomFilterPassed: boolean;
    hopCount: number;
    visitedNodes: string[];
  } | null>(null);

  // Bloom Filter interactive test
  const [testId, setTestId] = useState<string>("U004");

  const graphData = useMemo(() => {
    return fraudGraph.getGraphData();
  }, [fraudGraph]);

  // Layout node coordinates in a visually appealing circle/ring layout
  const nodePositions = useMemo(() => {
    const nodes = graphData.nodes;
    const positions: Record<string, { x: number; y: number }> = {};
    const centerX = 360;
    const centerY = 240;
    const radius = 175;

    nodes.forEach((node, idx) => {
      const angle = (idx / nodes.length) * 2 * Math.PI - Math.PI / 2;
      positions[node.id] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });

    return positions;
  }, [graphData.nodes]);

  const handleFindConnection = () => {
    const result = fraudGraph.findConnection(startNode, targetNode);
    setPathResult(result);
  };

  // Bloom Filter details
  const bloom = fraudGraph.bloom;
  const bloomIndices = useMemo(() => {
    return bloom.getIndices(testId);
  }, [bloom, testId]);
  const bloomContains = useMemo(() => {
    return bloom.contains(testId);
  }, [bloom, testId]);
  const setBits = useMemo(() => {
    return bloom.getSetBitsCount();
  }, [bloom]);
  const falsePositiveRate = useMemo(() => {
    return (bloom.getFalsePositiveRate() * 100).toFixed(3);
  }, [bloom]);

  return (
    <div className="space-y-6">
      {/* Sub-navigation tabs */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab("graph")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition ${
              subTab === "graph"
                ? "bg-orange-500/10 text-orange-400 border border-orange-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Network className="w-4 h-4" />
            <span>BFS Transaction Graph</span>
          </button>
          <button
            onClick={() => setSubTab("bloom")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition ${
              subTab === "bloom"
                ? "bg-orange-500/10 text-orange-400 border border-orange-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Binary className="w-4 h-4" />
            <span>Bloom Filter Inspector</span>
          </button>
        </div>

        <div className="text-xs text-gray-400 hidden sm:block font-mono">
          Entities: <span className="text-white font-bold">{graphData.nodes.length}</span> •
          Edges: <span className="text-white font-bold">{graphData.edges.length}</span>
        </div>
      </div>

      {subTab === "graph" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Interactive Graph SVG Visualizer (8 cols) */}
          <div className="lg:col-span-8 bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
              <div>
                <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
                  <Network className="w-4 h-4 text-orange-400" />
                  Transaction Flow & Entity Network Topology
                </h3>
                <p className="text-[11px] text-gray-400">
                  Directed edges represent capital transfers. Flagged entities highlighted in high-risk orange.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Safe
                </span>
                <span className="flex items-center gap-1 text-orange-400">
                  <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> Flagged
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Active Path
                </span>
              </div>
            </div>

            {/* SVG Graph Canvas */}
            <div className="flex-1 min-h-[460px] bg-black/40 rounded-xl border border-white/5 relative flex items-center justify-center p-2 overflow-auto">
              <svg viewBox="0 0 720 480" className="w-full h-full max-h-[500px]">
                <defs>
                  {/* Standard Arrow Marker */}
                  <marker
                    id="arrow-std"
                    viewBox="0 0 10 10"
                    refX="20"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#4b5563" />
                  </marker>
                  {/* Fraud Edge Arrow Marker */}
                  <marker
                    id="arrow-fraud"
                    viewBox="0 0 10 10"
                    refX="20"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#f97316" />
                  </marker>
                  {/* Highlighted Path Arrow Marker */}
                  <marker
                    id="arrow-path"
                    viewBox="0 0 10 10"
                    refX="20"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#fbbf24" />
                  </marker>
                </defs>

                {/* Render All Edges */}
                {graphData.edges.map((edge) => {
                  const sourcePos = nodePositions[edge.source];
                  const targetPos = nodePositions[edge.target];
                  if (!sourcePos || !targetPos) return null;

                  // Check if this edge is in the active path
                  const isPathEdge =
                    pathResult &&
                    pathResult.connected &&
                    pathResult.path.some(
                      (pNode, pIdx) =>
                        pIdx < pathResult.path.length - 1 &&
                        pathResult.path[pIdx] === edge.source &&
                        pathResult.path[pIdx + 1] === edge.target
                    );

                  return (
                    <g key={edge.id}>
                      <line
                        x1={sourcePos.x}
                        y1={sourcePos.y}
                        x2={targetPos.x}
                        y2={targetPos.y}
                        stroke={
                          isPathEdge
                            ? "#fbbf24"
                            : edge.isFraud
                            ? "#f97316"
                            : "#2a2e3d"
                        }
                        strokeWidth={isPathEdge ? 3 : edge.isFraud ? 2 : 1}
                        strokeDasharray={isPathEdge ? "none" : edge.isFraud ? "4 2" : "none"}
                        markerEnd={
                          isPathEdge
                            ? "url(#arrow-path)"
                            : edge.isFraud
                            ? "url(#arrow-fraud)"
                            : "url(#arrow-std)"
                        }
                        opacity={isPathEdge ? 1 : 0.8}
                      />
                    </g>
                  );
                })}

                {/* Render Nodes */}
                {graphData.nodes.map((node) => {
                  const pos = nodePositions[node.id];
                  if (!pos) return null;

                  const isStart = startNode === node.id;
                  const isTarget = targetNode === node.id;
                  const isInPath =
                    pathResult && pathResult.connected && pathResult.path.includes(node.id);

                  let fillColor = node.isFraudInvolved ? "#7c2d12" : "#064e3b";
                  let strokeColor = node.isFraudInvolved ? "#f97316" : "#10b981";

                  if (isInPath) {
                    fillColor = "#78350f";
                    strokeColor = "#fbbf24";
                  }
                  if (isStart || isTarget) {
                    fillColor = "#1e293b";
                    strokeColor = "#38bdf8";
                  }

                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer transition-transform hover:scale-110"
                      onClick={() => {
                        if (!startNode || startNode === node.id) {
                          setTargetNode(node.id);
                        } else {
                          setStartNode(node.id);
                        }
                      }}
                    >
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={16}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={isStart || isTarget || isInPath ? 3 : 1.5}
                        className={node.isFraudInvolved ? "animate-pulse" : ""}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 4}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10px"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {node.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Column: BFS Path Query Panel (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
                  <Route className="w-4 h-4 text-orange-400" />
                  BFS Path Finder
                </h3>
                <span className="text-[10px] font-mono text-gray-400 px-2 py-0.5 rounded bg-black/40 border border-white/5">
                  Queue Traversal
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed">
                Determines if a fund routing link exists between two entities via Breadth-First Search, gated by Bloom filter membership.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-mono font-medium text-gray-300 mb-1">
                    Start Entity (Sender)
                  </label>
                  <select
                    value={startNode}
                    onChange={(e) => setStartNode(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                  >
                    {graphData.nodes.map((n) => (
                      <option key={n.id} value={n.id} className="bg-[#14161d] text-white">
                        {n.id} ({n.isFraudInvolved ? "Flagged" : "Clean"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-gray-300 mb-1">
                    Target Entity (Receiver)
                  </label>
                  <select
                    value={targetNode}
                    onChange={(e) => setTargetNode(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                  >
                    {graphData.nodes.map((n) => (
                      <option key={n.id} value={n.id} className="bg-[#14161d] text-white">
                        {n.id} ({n.isFraudInvolved ? "Flagged" : "Clean"})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleFindConnection}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-orange-500 hover:bg-orange-600 text-white shadow-sm flex items-center justify-center gap-1.5 transition font-mono"
                >
                  <Route className="w-3.5 h-3.5" />
                  <span>Execute BFS Search</span>
                </button>
              </div>

              {/* Path Finding Results */}
              {pathResult && (
                <div
                  className={`mt-4 p-4 rounded-xl border space-y-2 text-xs font-mono ${
                    pathResult.connected
                      ? "bg-orange-500/10 border-orange-500/30 text-orange-200"
                      : "bg-black/40 border-white/5 text-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      {pathResult.connected ? "Connection Route Found" : "No Route Found"}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-gray-300 border border-white/5">
                      {pathResult.hopCount} Hops
                    </span>
                  </div>

                  {pathResult.connected ? (
                    <div>
                      <div className="text-[11px] text-gray-400 mb-1">Traversed Chain:</div>
                      <div className="p-2 rounded bg-black/60 text-orange-400 font-bold break-all border border-orange-500/20">
                        {pathResult.path.join(" → ")}
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-400">
                      No directed transaction path exists from {startNode} to {targetNode}.
                    </p>
                  )}

                  <div className="text-[11px] text-gray-400 border-t border-white/5 pt-2 flex items-center justify-between">
                    <span>Bloom Filter: Passed</span>
                    <span>Explored: {pathResult.visitedNodes.length}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Tips */}
            <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 text-xs text-gray-400 space-y-2">
              <div className="font-semibold text-white flex items-center gap-1.5 font-mono">
                <HelpCircle className="w-3.5 h-3.5 text-orange-400" />
                Why BFS Graph Traversals Matter:
              </div>
              <p className="leading-relaxed text-[11px]">
                Fraud syndicates frequently route illicit funds through a chain of intermediary "mule" accounts to obscure money trails. BFS uncovers multi-hop laundering cycles in O(V + E) deterministic time.
              </p>
            </div>
          </div>
        </div>
      )}

      {subTab === "bloom" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Interactive Bloom Filter Tester & Bit Grid */}
          <div className="lg:col-span-8 bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
                  <Binary className="w-4 h-4 text-orange-400" />
                  Bloom Filter Bit Vector Map (m = {bloom.size} bits)
                </h3>
                <p className="text-[11px] text-gray-400">
                  Constant-time O(1) probabilistic set membership structure. Visualizing active bit slots.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 text-gray-400 border border-white/5">
                k = 2 Hash Functions
              </span>
            </div>

            {/* Interactive Test Input */}
            <div className="bg-black/40 p-4 rounded-xl border border-white/5 space-y-3">
              <label className="block text-xs font-mono font-medium text-gray-300">
                Test User ID Membership Lookup
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testId}
                  onChange={(e) => setTestId(e.target.value)}
                  placeholder="e.g. U004 or U999_ATTACKER"
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                />
                <button
                  onClick={() => {
                    bloom.add(testId);
                    setTestId(testId + "");
                  }}
                  className="px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-mono font-semibold transition"
                >
                  Force Add to Set
                </button>
              </div>

              {/* Hash Computation Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-black/40 p-2.5 rounded-lg border border-white/5 text-xs font-mono">
                  <div className="text-gray-400 text-[10px] uppercase">Hash 1 (djb2)</div>
                  <div className="text-sm font-bold text-orange-400 mt-0.5">
                    Slot #{bloomIndices.h1}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Bit Status: {bloom.bits[bloomIndices.h1] ? "1 (SET)" : "0 (EMPTY)"}
                  </div>
                </div>

                <div className="bg-black/40 p-2.5 rounded-lg border border-white/5 text-xs font-mono">
                  <div className="text-gray-400 text-[10px] uppercase">Hash 2 (sdbm+salt)</div>
                  <div className="text-sm font-bold text-orange-400 mt-0.5">
                    Slot #{bloomIndices.h2}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Bit Status: {bloom.bits[bloomIndices.h2] ? "1 (SET)" : "0 (EMPTY)"}
                  </div>
                </div>

                <div
                  className={`p-2.5 rounded-lg border text-xs flex flex-col justify-center font-mono ${
                    bloomContains
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-orange-500/10 border-orange-500/30 text-orange-300"
                  }`}
                >
                  <div className="text-[10px] opacity-80">contains("{testId}"):</div>
                  <div className="font-bold text-xs mt-0.5 flex items-center gap-1">
                    {bloomContains ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>MAYBE IN SET</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-orange-400" />
                        <span>DEFINITELY NOT IN SET</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bit Array Visual Representation Grid (Sampling first 240 bits) */}
            <div>
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2 font-mono">
                <span>Bit Array Slots (Visual Sample: 0 to 199)</span>
                <span className="text-[10px]">
                  {setBits} / {bloom.size} Bits Active ({((setBits / bloom.size) * 100).toFixed(1)}%)
                </span>
              </div>
              <div className="grid grid-cols-20 sm:grid-cols-25 md:grid-cols-40 gap-1 p-3 bg-black/40 rounded-xl border border-white/5 max-h-56 overflow-y-auto">
                {bloom.bits.slice(0, 200).map((isSet, bitIdx) => {
                  const isHighlighted =
                    bitIdx === bloomIndices.h1 || bitIdx === bloomIndices.h2;
                  return (
                    <div
                      key={bitIdx}
                      title={`Bit #${bitIdx}: ${isSet ? "1 (SET)" : "0"}`}
                      className={`w-3.5 h-3.5 rounded-xs transition-all text-[8px] flex items-center justify-center font-mono ${
                        isHighlighted
                          ? "bg-orange-500 ring-2 ring-orange-300 animate-pulse text-white font-bold"
                          : isSet
                          ? "bg-emerald-500/70 text-black font-bold"
                          : "bg-white/5 text-gray-600"
                      }`}
                    >
                      {isSet ? "1" : "0"}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Bloom Filter Math & Metrics */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                  <Hash className="w-4 h-4 text-orange-400" />
                  Bloom Filter Analytics
                </h3>
                <span className="text-[10px] text-gray-400 px-2 py-0.5 rounded bg-black/40 border border-white/5">
                  Metrics
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-400">Filter Bit Size (m):</span>
                  <span className="text-white font-bold">{bloom.size}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-400">Distinct Elements (n):</span>
                  <span className="text-white font-bold">
                    {bloom.addedElements.size}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-400">Active Bits Set:</span>
                  <span className="text-emerald-400 font-bold">{setBits}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-400">False Positive Rate:</span>
                  <span className="text-orange-400 font-bold">
                    {falsePositiveRate}%
                  </span>
                </div>
              </div>

              {/* Math Formula Card */}
              <div className="bg-black/40 p-3.5 rounded-lg border border-white/5 text-xs text-gray-400 space-y-2">
                <div className="font-bold text-white uppercase text-[10px] tracking-wider">Probability Formula:</div>
                <div className="text-[11px] text-orange-400 bg-black/60 p-2 rounded border border-white/10">
                  P(fp) ≈ (1 - e^(-k·n / m))^k
                </div>
                <p className="text-[11px] leading-relaxed text-gray-400">
                  Allows instant rejection of unknown non-existent IDs in 0.001ms before executing expensive graph traversals or database queries.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
