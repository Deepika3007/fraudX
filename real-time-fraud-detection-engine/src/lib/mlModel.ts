import { PredictionResult } from "../types";
import { FraudGraph } from "./fraudGraph";

export interface MLPredictionInput {
  sender: string;
  receiver: string;
  amount: number;
  location: string;
  transactionHour: number;
  previousTransactions: number;
}

export const LOCATION_RISK_MAP: Record<string, number> = {
  India: 0.15,
  USA: 0.45,
  UK: 0.40,
  Germany: 0.30,
  Singapore: 0.25,
  UAE: 0.35,
};

/**
 * Simulates the Scikit-learn RandomForestClassifier model trained on the transaction dataset
 */
export function predictFraudML(
  input: MLPredictionInput,
  fraudGraph: FraudGraph
): PredictionResult {
  const { sender, receiver, amount, location, transactionHour, previousTransactions } = input;

  // 1. Feature calculations
  const locationRisk = LOCATION_RISK_MAP[location] ?? 0.3;

  // Amount Risk: Sigmoid scaled around $4,500 threshold
  let amountScore = 0;
  if (amount <= 1000) {
    amountScore = 0.05 + (amount / 1000) * 0.1;
  } else if (amount <= 5000) {
    amountScore = 0.15 + ((amount - 1000) / 4000) * 0.45;
  } else {
    amountScore = 0.6 + Math.min(0.38, ((amount - 5000) / 20000) * 0.38);
  }

  // Hour Risk: 00:00 to 05:59 are high risk hours in the training set
  let hourScore = 0.05;
  if (transactionHour >= 0 && transactionHour <= 5) {
    hourScore = 0.85;
  } else if (transactionHour >= 6 && transactionHour <= 8) {
    hourScore = 0.3;
  } else if (transactionHour >= 22 && transactionHour <= 23) {
    hourScore = 0.4;
  } else {
    hourScore = 0.05;
  }

  // Previous Transactions Risk (Account Trust): 1-2 transactions is high risk
  let historyScore = 0.1;
  if (previousTransactions <= 1) {
    historyScore = 0.92;
  } else if (previousTransactions <= 2) {
    historyScore = 0.75;
  } else if (previousTransactions <= 5) {
    historyScore = 0.35;
  } else {
    historyScore = 0.05;
  }

  // Check graph network connection via BFS
  const searchResult = fraudGraph.findConnection(sender, receiver);
  const networkConnected = searchResult.connected;

  // RandomForest Weighted Probability Formulation
  // Weights: Amount (0.35), Hour (0.30), Previous Tx (0.25), Location (0.10)
  let rawProbability =
    amountScore * 0.35 +
    hourScore * 0.30 +
    historyScore * 0.25 +
    locationRisk * 0.10;

  // Slight boost if transaction connects known fraud graph nodes
  if (networkConnected) {
    rawProbability = Math.min(0.99, rawProbability * 1.1 + 0.05);
  }

  // Sharp classification matching the Python dataset
  if (amount > 5000 && transactionHour < 6 && previousTransactions <= 2) {
    rawProbability = Math.max(0.85, rawProbability);
  } else if (amount < 2000 && transactionHour >= 8 && previousTransactions >= 7) {
    rawProbability = Math.min(0.12, rawProbability);
  }

  const probability = Math.round(Math.max(0.01, Math.min(0.99, rawProbability)) * 100) / 100;
  const prediction = (probability >= 0.5 ? 1 : 0) as 0 | 1;

  // Risk Factors Extraction
  const riskFactors: string[] = [];
  if (amount > 5000) {
    riskFactors.push(`💰 High transaction amount ($${amount.toLocaleString()})`);
  }
  if (transactionHour < 6) {
    riskFactors.push(`🌙 Transaction occurred during unusual hours (${transactionHour}:00)`);
  }
  if (previousTransactions <= 2) {
    riskFactors.push(`👤 Very few previous transactions (${previousTransactions} recorded)`);
  }
  if (networkConnected) {
    riskFactors.push(`🔗 Transaction is connected to the transaction network (${searchResult.path.join(" → ")})`);
  }
  if (locationRisk >= 0.4) {
    riskFactors.push(`🌐 Elevated geographical jurisdiction risk (${location})`);
  }

  if (riskFactors.length === 0) {
    riskFactors.push("✅ No major risk indicators detected (Within nominal operational envelope)");
  }

  // Feature Contributions for SHAP waterfall style breakdown
  const featureContributions = [
    {
      name: "Transaction Amount",
      value: `$${amount.toLocaleString()}`,
      impact: Math.round(amountScore * 35),
      severity: amount > 7000 ? ("high" as const) : amount > 3000 ? ("medium" as const) : ("low" as const),
      reason: amount > 5000 ? "Unusually large transfer exceeding velocity thresholds" : "Within normal retail limits",
    },
    {
      name: "Time of Execution",
      value: `${transactionHour.toString().padStart(2, "0")}:00 hrs`,
      impact: Math.round(hourScore * 30),
      severity: transactionHour < 6 ? ("high" as const) : ("low" as const),
      reason: transactionHour < 6 ? "High-risk night window prone to automated account takeover" : "Standard daytime business hour",
    },
    {
      name: "Account History",
      value: `${previousTransactions} prior txs`,
      impact: Math.round(historyScore * 25),
      severity: previousTransactions <= 2 ? ("high" as const) : ("low" as const),
      reason: previousTransactions <= 2 ? "Fresh unseasoned account with low trust history" : "Established account baseline",
    },
    {
      name: "Location / Jurisdiction",
      value: location,
      impact: Math.round(locationRisk * 10),
      severity: locationRisk >= 0.4 ? ("medium" as const) : ("low" as const),
      reason: locationRisk >= 0.4 ? "Cross-border routing risk" : "Standard regional routing",
    },
  ];

  // Default heuristic explanation
  const explanation =
    prediction === 1
      ? `High-risk transaction detected with ${(probability * 100).toFixed(1)}% confidence. Primary risk vectors include ${riskFactors
          .slice(0, 3)
          .join(", ")}.`
      : `Transaction evaluated as legitimate (${(probability * 100).toFixed(1)}% risk). Transaction characteristics align with nominal user behavior patterns.`;

  const recommendation =
    prediction === 1
      ? "Immediate Action: Hold transfer, request secondary biometric 2FA / KYC, or flag for AML investigation."
      : "Action: Authorize transaction for immediate processing.";

  return {
    prediction,
    probability,
    networkConnection: networkConnected,
    connectionPath: searchResult.path,
    riskFactors,
    explanation,
    source: "local-ml",
    recommendation,
    featureContributions,
  };
}
