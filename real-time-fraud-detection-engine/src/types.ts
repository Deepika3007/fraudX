export interface Transaction {
  id: string;
  sender: string;
  receiver: string;
  amount: number;
  location: "India" | "USA" | "UK" | "Germany" | "Singapore" | "UAE" | string;
  transactionHour: number;
  previousTransactions: number;
  isFraud: number; // 0 = Legitimate, 1 = Fraud
  timestamp?: string;
  riskScore?: number;
  status?: "Legitimate" | "Fraud" | "Pending Review" | "Blocked";
  riskFactors?: string[];
  flaggedBy?: string;
}

export interface PredictionResult {
  prediction: 0 | 1;
  probability: number; // 0.00 to 1.00
  networkConnection: boolean;
  connectionPath: string[];
  riskFactors: string[];
  explanation: string;
  source: "gemini-3.7-flash" | "rule-engine" | "local-ml";
  recommendation: string;
  featureContributions: {
    name: string;
    value: string | number;
    impact: number; // percentage contribution or weight
    severity: "low" | "medium" | "high";
    reason: string;
  }[];
}

export interface BloomFilterState {
  size: number;
  bitCount: number;
  elements: string[];
  bits: boolean[];
  hashCount: number;
}

export interface GraphNodeData {
  id: string;
  label: string;
  inDegree: number;
  outDegree: number;
  isFraudInvolved: boolean;
  totalVolume: number;
  x?: number;
  y?: number;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  amount: number;
  isFraud: boolean;
  hour: number;
}
