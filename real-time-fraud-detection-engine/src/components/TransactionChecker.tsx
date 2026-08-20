import React, { useState } from "react";
import { PredictionResult, Transaction } from "../types";
import { PRESET_TEST_CASES } from "../data/initialData";
import { RiskAnalysisResults } from "./RiskAnalysisResults";
import { FraudGraph } from "../lib/fraudGraph";
import { predictFraudML } from "../lib/mlModel";
import {
  Search,
  Zap,
  Clock,
  MapPin,
  DollarSign,
  User,
  History,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertOctagon,
  HelpCircle,
} from "lucide-react";

interface TransactionCheckerProps {
  fraudGraph: FraudGraph;
  onAddTransaction: (tx: Transaction) => void;
  geminiActive: boolean;
}

export const TransactionChecker: React.FC<TransactionCheckerProps> = ({
  fraudGraph,
  onAddTransaction,
  geminiActive,
}) => {
  // Input State
  const [sender, setSender] = useState<string>("U001");
  const [receiver, setReceiver] = useState<string>("U002");
  const [amount, setAmount] = useState<number>(500);
  const [location, setLocation] = useState<string>("India");
  const [transactionHour, setTransactionHour] = useState<number>(12);
  const [previousTransactions, setPreviousTransactions] = useState<number>(5);

  // Analysis State
  const [hasChecked, setHasChecked] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const LOCATIONS = ["India", "USA", "UK", "Germany", "Singapore", "UAE"];

  const handleApplyPreset = (presetData: typeof PRESET_TEST_CASES[0]["data"]) => {
    setSender(presetData.sender);
    setReceiver(presetData.receiver);
    setAmount(presetData.amount);
    setLocation(presetData.location);
    setTransactionHour(presetData.transactionHour);
    setPreviousTransactions(presetData.previousTransactions);
  };

  const handleCheckTransaction = async () => {
    setIsScanning(true);

    // 1. Run client-side RandomForest ML simulation + Bloom Filter + BFS
    const mlResult = predictFraudML(
      {
        sender,
        receiver,
        amount,
        location,
        transactionHour,
        previousTransactions,
      },
      fraudGraph
    );

    setResult(mlResult);
    setHasChecked(true);

    // 2. Fetch AI risk explanation from server
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/explain-fraud", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender,
          receiver,
          amount,
          location,
          transactionHour,
          previousTransactions,
          fraudProbability: mlResult.probability,
          networkConnected: mlResult.networkConnection,
          riskFactors: mlResult.riskFactors,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setResult((prev) =>
          prev
            ? {
                ...prev,
                explanation: data.explanation || prev.explanation,
                recommendation: data.recommendation || prev.recommendation,
                source: data.source || "gemini-3.7-flash",
              }
            : null
        );
      }
    } catch (e) {
      console.warn("AI Explanation request failed, using local rule fallback:", e);
    } finally {
      setIsAiLoading(false);
      setIsScanning(false);
    }
  };

  const handleCommitTransaction = (decision: "Approved" | "Blocked" | "Flagged") => {
    if (!result) return;
    const newTx: Transaction = {
      id: `TX-${Date.now().toString().slice(-4)}`,
      sender,
      receiver,
      amount,
      location,
      transactionHour,
      previousTransactions,
      isFraud: result.prediction,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
      riskScore: result.probability,
      status: decision === "Blocked" ? "Blocked" : decision === "Flagged" ? "Pending Review" : "Legitimate",
      riskFactors: result.riskFactors,
    };
    onAddTransaction(newTx);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: TRANSACTION INPUT FORM (4 cols on lg) */}
      <div className="lg:col-span-4 space-y-5">
        {/* Preset Selector Card */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5 font-mono">
              <Zap className="w-3.5 h-3.5 text-orange-400" />
              Quick Test Presets
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Auto-fill cases</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {PRESET_TEST_CASES.map((preset, idx) => (
              <button
                key={idx}
                id={`preset-btn-${idx}`}
                onClick={() => handleApplyPreset(preset.data)}
                className="text-left p-2.5 rounded-lg bg-black/40 hover:bg-white/5 hover:border-orange-500/40 border border-white/5 transition-all text-xs group"
              >
                <div className="font-semibold text-gray-200 group-hover:text-orange-400 flex items-center justify-between">
                  <span>{preset.label}</span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    ${preset.data.amount.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h2 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
              <Search className="w-4 h-4 text-orange-400" />
              Transaction Parameters
            </h2>
            <span className="text-[10px] text-gray-500 font-mono">Real-time Stream</span>
          </div>

          {/* Sender & Receiver IDs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sender-id-input" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 font-mono flex items-center gap-1">
                <User className="w-3 h-3 text-gray-500" />
                Sender ID
              </label>
              <input
                id="sender-id-input"
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. U001"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label htmlFor="receiver-id-input" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 font-mono flex items-center gap-1">
                <User className="w-3 h-3 text-gray-500" />
                Receiver ID
              </label>
              <input
                id="receiver-id-input"
                type="text"
                value={receiver}
                onChange={(e) => setReceiver(e.target.value)}
                placeholder="e.g. U002"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="amount-input" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-gray-500" />
                Transaction Amount ($ USD)
              </label>
              <span className="text-[11px] font-mono text-orange-400 font-semibold">
                ${amount.toLocaleString()}
              </span>
            </div>
            <div className="relative">
              <input
                id="amount-input"
                type="number"
                min="0"
                step="100"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full bg-black/40 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500"
              />
              <span className="absolute left-3 top-2.5 text-xs text-gray-500 font-mono">$</span>
            </div>
          </div>

          {/* Location Select */}
          <div>
            <label htmlFor="location-select" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 font-mono flex items-center gap-1">
              <MapPin className="w-3 h-3 text-gray-500" />
              Jurisdiction / Location
            </label>
            <select
              id="location-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-orange-500"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc} className="bg-[#14161d] text-gray-200">
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Transaction Hour Slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="transaction-hour-slider" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <Clock className="w-3 h-3 text-gray-500" />
                Transaction Hour (24-hr)
              </label>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  transactionHour < 6
                    ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                    : "bg-black/40 text-gray-300 border border-white/5"
                }`}
              >
                {transactionHour.toString().padStart(2, "0")}:00 hrs {transactionHour < 6 ? "🌙 (Night Risk)" : "☀️ (Day)"}
              </span>
            </div>
            <input
              id="transaction-hour-slider"
              type="range"
              min="0"
              max="23"
              value={transactionHour}
              onChange={(e) => setTransactionHour(Number(e.target.value))}
              className="w-full h-1.5 bg-black/60 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[10px] text-gray-500 mt-1 font-mono">
              <span>00:00 (Midnight)</span>
              <span>12:00 (Noon)</span>
              <span>23:00</span>
            </div>
          </div>

          {/* Previous Transactions Count */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="previous-tx-input" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <History className="w-3 h-3 text-gray-500" />
                Previous Transactions Count
              </label>
              <span
                className={`text-xs font-mono font-semibold ${
                  previousTransactions <= 2 ? "text-orange-400" : "text-emerald-400"
                }`}
              >
                {previousTransactions} {previousTransactions <= 2 ? "(Low Trust)" : "(Established)"}
              </span>
            </div>
            <input
              id="previous-tx-input"
              type="number"
              min="0"
              max="100"
              value={previousTransactions}
              onChange={(e) => setPreviousTransactions(Math.max(0, Number(e.target.value)))}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Primary Action Button */}
          <button
            id="check-transaction-btn"
            onClick={handleCheckTransaction}
            disabled={isScanning}
            className="w-full py-3 px-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-950/40 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            {isScanning ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Running RF + Bloom + BFS Pipeline...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-orange-200" />
                <span>CHECK TRANSACTION</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: INSPECTION RESULTS & AI AUDIT (8 cols on lg) */}
      <div className="lg:col-span-8">
        {hasChecked && result ? (
          <RiskAnalysisResults
            result={result}
            input={{ sender, receiver, amount, location, transactionHour, previousTransactions }}
            onReanalyzeAI={handleCheckTransaction}
            isAiLoading={isAiLoading}
            onCommitTransaction={handleCommitTransaction}
          />
        ) : (
          <div className="h-full min-h-[420px] bg-[#1a1c23] border border-white/5 border-dashed rounded-xl flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center mb-4">
              <ShieldCheck className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-base font-bold text-white mb-1 font-mono">
              Ready for Real-Time Transaction Scoring
            </h3>
            <p className="text-xs text-gray-400 max-w-md leading-relaxed mb-5">
              Fill in the transaction parameters or pick one of the quick test presets, then click
              <strong className="text-orange-400 font-semibold"> "CHECK TRANSACTION"</strong> to run
              the Scikit-learn Random Forest model, Bloom filter lookup, BFS transaction network analysis, and Gemini AI risk explanation.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => {
                  handleApplyPreset(PRESET_TEST_CASES[0].data);
                  setTimeout(handleCheckTransaction, 50);
                }}
                className="px-3 py-1.5 rounded-lg bg-black/40 hover:bg-white/5 text-xs text-gray-300 border border-white/10 font-mono transition"
              >
                Run Smurfing Attack Test →
              </button>
              <button
                onClick={() => {
                  handleApplyPreset(PRESET_TEST_CASES[1].data);
                  setTimeout(handleCheckTransaction, 50);
                }}
                className="px-3 py-1.5 rounded-lg bg-black/40 hover:bg-white/5 text-xs text-gray-300 border border-white/10 font-mono transition"
              >
                Run Safe Daylight Test →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
