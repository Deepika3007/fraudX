/**
 * Probabilistic Bloom Filter Implementation for Fast Identity Lookup
 * Matches Python implementation logic with multiple hashing algorithms and bit tracking
 */

export class BloomFilter {
  public size: number;
  public bits: boolean[];
  public addedElements: Set<string>;

  constructor(size: number = 1000) {
    this.size = size;
    this.bits = new Array(size).fill(false);
    this.addedElements = new Set<string>();
  }

  // Consistent string hash 1 (djb2 variation)
  public hash1(value: string): number {
    let hash = 5381;
    const str = String(value);
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33) ^ str.charCodeAt(i);
    }
    return Math.abs(hash) % this.size;
  }

  // Consistent string hash 2 (sdbm with salt "fraud_")
  public hash2(value: string): number {
    let hash = 0;
    const str = "fraud_" + String(value);
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + (hash << 6) + (hash << 16) - hash;
    }
    return Math.abs(hash) % this.size;
  }

  // Optional 3rd hash (FNV-1a) for heightened accuracy
  public hash3(value: string): number {
    let hash = 2166136261;
    const str = "sec_" + String(value) + "_v2";
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return Math.abs(hash) % this.size;
  }

  public getIndices(value: string): { h1: number; h2: number; h3: number } {
    return {
      h1: this.hash1(value),
      h2: this.hash2(value),
      h3: this.hash3(value),
    };
  }

  public add(value: string): void {
    const h1 = this.hash1(value);
    const h2 = this.hash2(value);
    this.bits[h1] = true;
    this.bits[h2] = true;
    this.addedElements.add(String(value));
  }

  public contains(value: string): boolean {
    const h1 = this.hash1(value);
    const h2 = this.hash2(value);
    return this.bits[h1] && this.bits[h2];
  }

  public getSetBitsCount(): number {
    return this.bits.filter(Boolean).length;
  }

  /**
   * Theoretical False Positive Probability:
   * p ≈ (1 - e^(-k*n/m))^k
   */
  public getFalsePositiveRate(): number {
    const m = this.size;
    const k = 2; // two hash functions
    const n = this.addedElements.size;
    if (n === 0) return 0;
    const exponent = (-k * n) / m;
    const prob = Math.pow(1 - Math.exp(exponent), k);
    return Math.max(0, Math.min(prob, 1));
  }

  public clear(): void {
    this.bits.fill(false);
    this.addedElements.clear();
  }
}
