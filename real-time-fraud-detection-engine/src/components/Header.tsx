import React from "react";
import { Shield, ShieldAlert, Activity, Play, Pause, Cpu, GitFork, BarChart3, Database, Network, Zap } from "lucide-react";

interface HeaderProps {
  activeTab: "checker" | "dashboard" | "network" | "ledger" | "pipeline";
  setActiveTab: (tab: "checker" | "dashboard" | "network" | "ledger" | "pipeline") => void;
  isStreaming: boolean;
  setIsStreaming: (val: boolean) => void;
  totalTxCount: number;
  fraudTxCount: number;
  geminiActive: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isStreaming,
  setIsStreaming,
  totalTxCount,
  fraudTxCount,
  geminiActive,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#14161d] border-b border-white/5 text-[#e0e2e7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight uppercase text-white font-mono">
                  FraudEngine <span className="text-orange-500 font-bold">v2.4</span>
                </h1>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  ENTERPRISE
                </span>
              </div>
              <p className="text-[11px] text-gray-400 hidden sm:block font-mono">
                Scikit-Learn RF • Bloom Filter • BFS Graph • Gemini AI
              </p>
            </div>
          </div>

          {/* Center/Right Status Telemetry (Elegant Dark style) */}
          <div className="hidden lg:flex items-center gap-4 text-xs font-mono text-gray-500">
            <div>
              PIPELINE:{" "}
              <span className="text-emerald-500 font-semibold underline decoration-emerald-500/30 underline-offset-4">
                ACTIVE
              </span>
            </div>
            <div>
              LATENCY: <span className="text-emerald-500 font-semibold">14ms</span>
            </div>
            <div>
              MODEL:{" "}
              <span className="text-blue-400 italic">
                {geminiActive ? "RandomForest+Gemini3.7" : "RandomForest_v9"}
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Stream Simulator Toggle */}
            <button
              id="live-stream-toggle-btn"
              onClick={() => setIsStreaming(!isStreaming)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                isStreaming
                  ? "bg-orange-500/20 text-orange-300 border border-orange-500/40 shadow-sm shadow-orange-950/30 animate-pulse"
                  : "bg-black/40 hover:bg-white/5 text-gray-300 border border-white/10"
              }`}
            >
              {isStreaming ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-orange-400" />
                  <span>STREAMING</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>SIMULATE STREAM</span>
                </>
              )}
            </button>

            {/* Fraud stat counter */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-black/40 border border-white/10">
              <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-gray-500 text-[10px] uppercase">Flags:</span>
              <span className="font-bold text-orange-500">{fraudTxCount}</span>
              <span className="text-gray-600">/</span>
              <span className="text-gray-400">{totalTxCount}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 border-t border-white/5 pt-1 overflow-x-auto no-scrollbar">
          <button
            id="nav-tab-checker"
            onClick={() => setActiveTab("checker")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === "checker"
                ? "text-orange-400 border-orange-500 bg-orange-500/5 font-semibold"
                : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/5"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Transaction Inspector</span>
          </button>

          <button
            id="nav-tab-dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === "dashboard"
                ? "text-orange-400 border-orange-500 bg-orange-500/5 font-semibold"
                : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/5"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Fraud Analytics Dashboard</span>
          </button>

          <button
            id="nav-tab-network"
            onClick={() => setActiveTab("network")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === "network"
                ? "text-orange-400 border-orange-500 bg-orange-500/5 font-semibold"
                : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/5"
            }`}
          >
            <Network className="w-4 h-4" />
            <span>Graph & Bloom Filter</span>
          </button>

          <button
            id="nav-tab-ledger"
            onClick={() => setActiveTab("ledger")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === "ledger"
                ? "text-orange-400 border-orange-500 bg-orange-500/5 font-semibold"
                : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/5"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Transaction Records</span>
          </button>

          <button
            id="nav-tab-pipeline"
            onClick={() => setActiveTab("pipeline")}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap border-b-2 ${
              activeTab === "pipeline"
                ? "text-orange-400 border-orange-500 bg-orange-500/5 font-semibold"
                : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/5"
            }`}
          >
            <GitFork className="w-4 h-4" />
            <span>System Pipeline & Tech</span>
          </button>
        </div>
      </div>
    </header>
  );
};
