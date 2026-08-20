import React, { useState } from "react";
import { PredictionResult } from "../types";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Share2,
  FileText,
  Ban,
  Check,
  TrendingUp,
  Cpu,
  ChevronRight,
  Route,
} from "lucide-react";

interface RiskAnalysisResultsProps {
  result: PredictionResult;
  input: {
    sender: string;
    receiver: string;
    amount: number;
    location: string;
    transactionHour: number;
    previousTransactions: number;
  };
  onReanalyzeAI: () => void;
  isAiLoading: boolean;
  onCommitTransaction?: (decision: "Approved" | "Blocked" | "Flagged") => void;
}

export const RiskAnalysisResults: React.FC<RiskAnalysisResultsProps> = ({
  result,
  input,
  onReanalyzeAI,
  isAiLoading,
  onCommitTransaction,
}) => {
  const [decisionMade, setDecisionMade] = useState<string | null>(null);
  const isFraud = result.prediction === 1;
  const probPercent = (result.probability * 100).toFixed(1);

  const handleDecision = (type: "Approved" | "Blocked" | "Flagged") => {
    setDecisionMade(type);
    if (onCommitTransaction) {
      onCommitTransaction(type);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. KEY RESULT METRICS (3 COLUMNS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Fraud Probability Metric Card */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Fraud Probability</span>
            <span className="text-gray-500">RF Ensemble</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-3xl font-mono font-bold tracking-tight ${
                result.probability >= 0.7
                  ? "text-orange-500"
                  : result.probability >= 0.4
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              {probPercent}%
            </span>
            <span className="text-xs text-gray-400">
              {result.probability >= 0.5 ? "Threshold Exceeded (≥50%)" : "Within Safety Margin"}
            </span>
          </div>

          {/* Mini progress bar */}
          <div className="w-full bg-black/60 h-2 rounded-full mt-3 overflow-hidden border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                result.probability >= 0.7
                  ? "bg-orange-500"
                  : result.probability >= 0.4
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${Math.max(4, result.probability * 100)}%` }}
            />
          </div>
        </div>

        {/* Prediction Status Metric Card */}
        <div
          className={`border rounded-xl p-4 shadow-sm relative overflow-hidden ${
            isFraud
              ? "bg-[#1a1c23] border-l-4 border-l-orange-500 border-white/5"
              : "bg-[#1a1c23] border-l-4 border-l-emerald-500 border-white/5"
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Classification Status</span>
            <span className="text-gray-500">Decision</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {isFraud ? (
              <ShieldAlert className="w-7 h-7 text-orange-500 flex-shrink-0" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-emerald-400 flex-shrink-0" />
            )}
            <div>
              <div
                className={`text-xl font-bold tracking-wide font-mono ${
                  isFraud ? "text-orange-500" : "text-emerald-400"
                }`}
              >
                {isFraud ? "FRAUD DETECTED" : "SAFE TO PROCESS"}
              </div>
              <p className="text-xs text-gray-400">
                {isFraud ? "Immediate intervention advised" : "Standard verification passed"}
              </p>
            </div>
          </div>
        </div>

        {/* Network Connection Metric Card (Bloom Filter + BFS) */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Network Connection</span>
            <span className="text-gray-500">Bloom + BFS</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Route
              className={`w-6 h-6 flex-shrink-0 ${
                result.networkConnection ? "text-orange-400" : "text-gray-500"
              }`}
            />
            <div>
              <div
                className={`text-lg font-bold font-mono ${
                  result.networkConnection ? "text-orange-400" : "text-gray-300"
                }`}
              >
                {result.networkConnection ? "Detected in Network" : "No Link Found"}
              </div>
              <p className="text-xs text-gray-400 font-mono truncate max-w-[200px]">
                {result.networkConnection
                  ? `Path: ${result.connectionPath.join(" → ")}`
                  : "Isolated transaction pair"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. FRAUD DECISION BANNER */}
      <div
        className={`p-4 rounded-xl border flex items-center gap-3 ${
          isFraud
            ? "bg-[#14161d] border-l-4 border-l-orange-500 border-white/5 text-gray-200"
            : "bg-[#14161d] border-l-4 border-l-emerald-500 border-white/5 text-gray-200"
        }`}
      >
        {isFraud ? (
          <AlertTriangle className="w-6 h-6 text-orange-500 flex-shrink-0" />
        ) : (
          <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
        )}
        <div className="flex-1">
          <div className="font-bold text-sm sm:text-base font-mono">
            {isFraud
              ? "HIGH RISK: Potential fraudulent transaction detected!"
              : "LOW RISK: Transaction appears legitimate."}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {isFraud
              ? "Entity risk parameters exceed threshold limits. Model confidence is elevated due to anomalous timing and velocity indicators."
              : "Transaction velocity, timing, and amounts fall well within safe expected behavioral boundaries."}
          </p>
        </div>
      </div>

      {/* 3. RISK FACTORS CHECKLIST */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-orange-500">⚠️</span>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">
              Identified Risk Factors
            </h3>
          </div>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-black/40 text-gray-300 font-mono border border-white/5">
            {result.riskFactors.length} Indicators
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {result.riskFactors.map((factor, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2.5 p-3 rounded-lg border text-xs ${
                factor.startsWith("✅")
                  ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                  : "bg-black/40 border-white/5 text-gray-300"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0" />
              <span>{factor}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. SHAP-STYLE FEATURE ATTRIBUTION WATERFALL */}
      {result.featureContributions && result.featureContributions.length > 0 && (
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">
                Model Feature Importance & Contribution Breakdown
              </h3>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">RandomForest Weights</span>
          </div>

          <div className="space-y-3">
            {result.featureContributions.map((fc, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-300">
                    {fc.name} <span className="text-gray-500 font-mono">({fc.value})</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-[11px]">{fc.reason}</span>
                    <span
                      className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        fc.severity === "high"
                          ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                          : fc.severity === "medium"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      +{fc.impact}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full ${
                      fc.severity === "high"
                        ? "bg-orange-500"
                        : fc.severity === "medium"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.max(5, (fc.impact / 40) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. AI RISK EXPLANATION (GEMINI LLM ENGINE) */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-md relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                AI Forensic Analysis & Compliance Audit
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  {result.source === "gemini-3.7-flash" ? "Gemini 3.7 Flash" : "Rule Engine"}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400">
                Automated forensic audit and regulatory risk synthesis
              </p>
            </div>
          </div>

          <button
            id="reanalyze-ai-btn"
            onClick={onReanalyzeAI}
            disabled={isAiLoading}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono bg-black/40 hover:bg-white/5 text-gray-300 border border-white/10 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? "animate-spin text-orange-400" : "text-gray-400"}`} />
            <span>{isAiLoading ? "Generating..." : "Regenerate AI Report"}</span>
          </button>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-lg p-4 text-xs sm:text-sm text-gray-300 leading-relaxed space-y-2 whitespace-pre-line font-mono">
          {isAiLoading ? (
            <div className="flex items-center gap-3 py-4 text-orange-400 font-mono text-xs">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Querying Gemini 3.7 Flash forensic model for comprehensive analysis...</span>
            </div>
          ) : (
            <div>{result.explanation}</div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-gray-300">Recommended Action:</span>
            <span className="text-orange-400 font-mono font-semibold">{result.recommendation}</span>
          </div>
          <span className="text-[11px] text-gray-500 font-mono">ISO 20022 AML Standard</span>
        </div>
      </div>

      {/* 6. ANALYST ACTION BAR */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-gray-400">
          {decisionMade ? (
            <span className="text-emerald-400 font-mono font-medium flex items-center gap-1">
              <Check className="w-4 h-4" /> Action recorded: Transaction marked as {decisionMade}
            </span>
          ) : (
            <span className="font-mono text-xs">Take immediate action on transaction {input.sender} → {input.receiver}:</span>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            id="action-block-btn"
            onClick={() => handleDecision("Blocked")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold bg-orange-600 hover:bg-orange-500 text-white shadow-sm transition"
          >
            <Ban className="w-3.5 h-3.5" />
            <span>BLOCK & REJECT</span>
          </button>

          <button
            id="action-flag-btn"
            onClick={() => handleDecision("Flagged")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>HOLD FOR SAR</span>
          </button>

          <button
            id="action-approve-btn"
            onClick={() => handleDecision("Approved")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition"
          >
            <Check className="w-3.5 h-3.5" />
            <span>AUTHORIZE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
