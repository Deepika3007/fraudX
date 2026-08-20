import React, { useState, useEffect, useMemo, useRef } from "react";
import { Transaction } from "./types";
import { INITIAL_TRANSACTIONS } from "./data/initialData";
import { FraudGraph } from "./lib/fraudGraph";
import { predictFraudML } from "./lib/mlModel";
import { Header } from "./components/Header";
import { TransactionChecker } from "./components/TransactionChecker";
import { DashboardView } from "./components/DashboardView";
import { NetworkGraphView } from "./components/NetworkGraphView";
import { TransactionTable } from "./components/TransactionTable";
import { PipelineArchitecture } from "./components/PipelineArchitecture";
import { ShieldAlert, AlertTriangle, CheckCircle2, Bell, X } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "checker" | "dashboard" | "network" | "ledger" | "pipeline"
  >("checker");
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [geminiActive, setGeminiActive] = useState<boolean>(false);
  const [liveAlerts, setLiveAlerts] = useState<{ id: string; msg: string; isFraud: boolean }[]>([]);

  // Initialize and populate Fraud Graph
  const fraudGraph = useMemo(() => {
    const graph = new FraudGraph(1000);
    transactions.forEach((tx) => {
      graph.addTransaction(
        tx.sender,
        tx.receiver,
        tx.amount,
        tx.isFraud === 1,
        tx.transactionHour
      );
    });
    return graph;
  }, [transactions]);

  // Check Backend & Gemini API Status
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data.geminiConfigured) {
          setGeminiActive(true);
        }
      })
      .catch(() => {
        console.log("Server health check completed (running local fallback mode).");
      });
  }, []);

  // Add a new transaction
  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
    if (newTx.isFraud === 1) {
      setLiveAlerts((prev) => [
        {
          id: newTx.id,
          msg: `🚨 High Risk: ${newTx.sender} → ${newTx.receiver} ($${newTx.amount.toLocaleString()})`,
          isFraud: true,
        },
        ...prev.slice(0, 3),
      ]);
    }
  };

  // Live Simulated Stream Interval
  const streamIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isStreaming) {
      streamIntervalRef.current = window.setInterval(() => {
        const senders = ["U001", "U004", "U006", "U010", "U012", "U016", "U018", "U022_NEW", "U025"];
        const receivers = ["U002", "U005", "U007", "U011", "U013", "U017", "U019", "U001", "U003"];
        const locations = ["India", "USA", "UK", "Germany", "Singapore", "UAE"];

        const s = senders[Math.floor(Math.random() * senders.length)];
        const r = receivers[Math.floor(Math.random() * receivers.length)];
        const loc = locations[Math.floor(Math.random() * locations.length)];
        const isAnomalous = Math.random() < 0.35; // 35% chance of simulated fraud
        const hour = isAnomalous ? Math.floor(Math.random() * 5) : 8 + Math.floor(Math.random() * 12);
        const amount = isAnomalous
          ? 5000 + Math.floor(Math.random() * 18000)
          : 200 + Math.floor(Math.random() * 2500);
        const prevTx = isAnomalous ? 1 : 4 + Math.floor(Math.random() * 15);

        const evalResult = predictFraudML(
          {
            sender: s,
            receiver: r,
            amount,
            location: loc,
            transactionHour: hour,
            previousTransactions: prevTx,
          },
          fraudGraph
        );

        const newTx: Transaction = {
          id: `TX-${(1000 + transactions.length + 1).toString()}`,
          sender: s,
          receiver: r,
          amount,
          location: loc,
          transactionHour: hour,
          previousTransactions: prevTx,
          isFraud: evalResult.prediction,
          timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
          riskScore: evalResult.probability,
          status: evalResult.prediction === 1 ? "Fraud" : "Legitimate",
          riskFactors: evalResult.riskFactors,
        };

        setTransactions((prev) => [newTx, ...prev]);

        if (evalResult.prediction === 1) {
          setLiveAlerts((prev) => [
            {
              id: newTx.id,
              msg: `🚨 Stream Alert: $${amount.toLocaleString()} flagged at ${hour}:00 (${s} → ${r})`,
              isFraud: true,
            },
            ...prev.slice(0, 3),
          ]);
        }
      }, 3500);
    } else {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    }

    return () => {
      if (streamIntervalRef.current) clearInterval(streamIntervalRef.current);
    };
  }, [isStreaming, transactions.length, fraudGraph]);

  const fraudCount = transactions.filter((t) => t.isFraud === 1).length;

  return (
    <div className="min-h-screen bg-[#0d0e12] text-[#e0e2e7] font-sans selection:bg-orange-500/30 selection:text-orange-200">
      {/* Top Application Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isStreaming={isStreaming}
        setIsStreaming={setIsStreaming}
        totalTxCount={transactions.length}
        fraudTxCount={fraudCount}
        geminiActive={geminiActive}
      />

      {/* Live Stream Alert Toast Bar */}
      {liveAlerts.length > 0 && isStreaming && (
        <div className="bg-orange-500/10 border-b border-orange-500/20 px-4 py-2 text-xs flex items-center justify-between text-orange-300 font-mono">
          <div className="flex items-center gap-2 max-w-4xl truncate">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping flex-shrink-0" />
            <Bell className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
            <span className="font-semibold">{liveAlerts[0]?.msg}</span>
          </div>
          <button
            onClick={() => setLiveAlerts([])}
            className="text-gray-400 hover:text-white text-[11px] flex items-center gap-1 font-mono"
          >
            <span>Clear alerts</span>
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "checker" && (
          <TransactionChecker
            fraudGraph={fraudGraph}
            onAddTransaction={handleAddTransaction}
            geminiActive={geminiActive}
          />
        )}

        {activeTab === "dashboard" && <DashboardView transactions={transactions} />}

        {activeTab === "network" && <NetworkGraphView fraudGraph={fraudGraph} />}

        {activeTab === "ledger" && (
          <TransactionTable
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
          />
        )}

        {activeTab === "pipeline" && <PipelineArchitecture />}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 mt-12 py-6 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="font-mono">
            🛡️ <strong className="text-gray-300">Real-Time Fraud Detection Engine</strong> • Scikit-learn RF + Bloom Filter + BFS + Gemini AI
          </div>
          <div className="font-mono text-gray-400">
            ISO 20022 Financial AML Standard
          </div>
        </div>
      </footer>
    </div>
  );
}
