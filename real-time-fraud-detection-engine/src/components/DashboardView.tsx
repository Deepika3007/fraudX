import React, { useMemo } from "react";
import { Transaction } from "../types";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import {
  DollarSign,
  ShieldAlert,
  ShieldCheck,
  Percent,
  TrendingUp,
  Globe,
  Clock,
  Layers,
} from "lucide-react";

interface DashboardViewProps {
  transactions: Transaction[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({ transactions }) => {
  // KPI Calculations
  const totalCount = transactions.length;
  const fraudCount = transactions.filter((t) => t.isFraud === 1).length;
  const legitCount = totalCount - fraudCount;
  const fraudRate = totalCount > 0 ? (fraudCount / totalCount) * 100 : 0;

  const totalVolume = transactions.reduce((acc, t) => acc + t.amount, 0);
  const fraudVolume = transactions.filter((t) => t.isFraud === 1).reduce((acc, t) => acc + t.amount, 0);
  const avgFraudAmount = fraudCount > 0 ? Math.round(fraudVolume / fraudCount) : 0;

  // 1. Donut Chart Data: Legitimate vs Fraud
  const pieData = useMemo(() => {
    return [
      { name: "Legitimate", value: legitCount, color: "#10b981" },
      { name: "Fraud", value: fraudCount, color: "#f97316" },
    ];
  }, [legitCount, fraudCount]);

  // 2. Amount Distribution Bins Data
  const amountDistributionData = useMemo(() => {
    const bins = [
      { range: "$0 - $1k", min: 0, max: 1000, legit: 0, fraud: 0 },
      { range: "$1k - $3k", min: 1000, max: 3000, legit: 0, fraud: 0 },
      { range: "$3k - $8k", min: 3000, max: 8000, legit: 0, fraud: 0 },
      { range: "$8k - $15k", min: 8000, max: 15000, legit: 0, fraud: 0 },
      { range: "$15k+", min: 15000, max: 1000000, legit: 0, fraud: 0 },
    ];

    transactions.forEach((tx) => {
      for (const bin of bins) {
        if (tx.amount >= bin.min && tx.amount < bin.max) {
          if (tx.isFraud === 1) bin.fraud += 1;
          else bin.legit += 1;
          break;
        }
      }
    });

    return bins;
  }, [transactions]);

  // 3. Scatter Plot Data: Hour vs Amount with Risk Pattern
  const scatterLegitData = useMemo(() => {
    return transactions
      .filter((t) => t.isFraud === 0)
      .map((t) => ({
        hour: t.transactionHour,
        amount: t.amount,
        prevTx: t.previousTransactions,
        sender: t.sender,
        receiver: t.receiver,
        location: t.location,
        type: "Legitimate",
      }));
  }, [transactions]);

  const scatterFraudData = useMemo(() => {
    return transactions
      .filter((t) => t.isFraud === 1)
      .map((t) => ({
        hour: t.transactionHour,
        amount: t.amount,
        prevTx: t.previousTransactions,
        sender: t.sender,
        receiver: t.receiver,
        location: t.location,
        type: "Fraud",
      }));
  }, [transactions]);

  // 4. Geographic Risk Distribution
  const locationData = useMemo(() => {
    const locMap: Record<string, { total: number; fraud: number; legit: number }> = {};
    transactions.forEach((t) => {
      if (!locMap[t.location]) {
        locMap[t.location] = { total: 0, fraud: 0, legit: 0 };
      }
      locMap[t.location].total += 1;
      if (t.isFraud === 1) locMap[t.location].fraud += 1;
      else locMap[t.location].legit += 1;
    });

    return Object.entries(locMap).map(([loc, stats]) => ({
      location: loc,
      fraud: stats.fraud,
      legit: stats.legit,
      rate: ((stats.fraud / stats.total) * 100).toFixed(0),
    }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* 1. KPI STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Transactions */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Total Transactions</span>
            <Layers className="w-4 h-4 text-gray-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-white">{totalCount}</div>
          <div className="text-xs text-gray-400 mt-1 font-mono">
            Volume: <span className="text-gray-200 font-semibold">${totalVolume.toLocaleString()}</span>
          </div>
        </div>

        {/* Fraud Transactions */}
        <div className="bg-[#1a1c23] border border-l-4 border-l-orange-500 border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Fraud Detected</span>
            <ShieldAlert className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-orange-500">{fraudCount}</div>
          <div className="text-xs text-gray-400 mt-1 font-mono">
            Blocked: <span className="text-orange-400 font-semibold">${fraudVolume.toLocaleString()}</span>
          </div>
        </div>

        {/* Legitimate Transactions */}
        <div className="bg-[#1a1c23] border border-l-4 border-l-emerald-500 border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Legitimate</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-400">{legitCount}</div>
          <div className="text-xs text-gray-400 mt-1 font-mono">
            Clean Transactions Cleared
          </div>
        </div>

        {/* Fraud Rate */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono mb-1">
            <span>Fraud Attack Rate</span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-400">
            {fraudRate.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400 mt-1 font-mono">
            Avg Fraud: <span className="text-gray-300">${avgFraudAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN CHARTS ROW 1: Donut & Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fraud vs Legitimate Chart */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
            <div>
              <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Fraud vs Legitimate Split</h3>
              <p className="text-[11px] text-gray-400">Transaction volume split by classification</p>
            </div>
            <span className="text-[10px] font-mono text-gray-400 px-2 py-0.5 rounded bg-black/40 border border-white/5">
              Recharts/Donut
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#1a1c23" strokeWidth={3} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#14161d",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#e0e2e7",
                    fontSize: "12px",
                    fontFamily: "monospace",
                  }}
                  formatter={(val: number) => [`${val} Transactions`, "Count"]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-xs font-mono text-gray-300">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Amount Distribution */}
        <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
            <div>
              <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Transaction Value Distribution</h3>
              <p className="text-[11px] text-gray-400">Volume distribution across value brackets</p>
            </div>
            <span className="text-[10px] font-mono text-gray-400 px-2 py-0.5 rounded bg-black/40 border border-white/5">
              Histogram
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={amountDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232733" />
                <XAxis dataKey="range" stroke="#717a8c" tick={{ fontSize: 10, fontFamily: "monospace" }} />
                <YAxis stroke="#717a8c" tick={{ fontSize: 10, fontFamily: "monospace" }} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#14161d",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#e0e2e7",
                    fontSize: "12px",
                    fontFamily: "monospace",
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span className="text-xs font-mono text-gray-300">
                      {value === "legit" ? "Legitimate" : "Fraud"}
                    </span>
                  )}
                />
                <Bar dataKey="legit" fill="#10b981" radius={[4, 4, 0, 0]} name="legit" />
                <Bar dataKey="fraud" fill="#f97316" radius={[4, 4, 0, 0]} name="fraud" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. SCATTER PLOT: Transaction Risk Pattern (Hour vs Amount) */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
              <Clock className="w-4 h-4 text-orange-400" />
              Transaction Risk Pattern (Hour of Day vs Amount)
            </h3>
            <p className="text-[11px] text-gray-400">
              Notice anomalous clustering during night hours (00:00 - 05:00) and high-value spikes (&gt;$5,000)
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Legitimate
            </span>
            <span className="flex items-center gap-1 text-orange-400">
              <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /> Fraud
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232733" />
              <XAxis
                type="number"
                dataKey="hour"
                name="Transaction Hour"
                unit=":00"
                domain={[0, 23]}
                stroke="#717a8c"
                tick={{ fontSize: 10, fontFamily: "monospace" }}
              />
              <YAxis
                type="number"
                dataKey="amount"
                name="Amount"
                unit="$"
                stroke="#717a8c"
                tick={{ fontSize: 10, fontFamily: "monospace" }}
              />
              <ZAxis type="number" dataKey="prevTx" range={[50, 400]} name="Previous Transactions" />
              <RechartsTooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ payload }) => {
                  if (!payload || payload.length === 0) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[#14161d] border border-white/10 p-3 rounded-lg text-xs space-y-1 shadow-xl font-mono">
                      <div className="font-bold flex items-center justify-between gap-4">
                        <span className="text-white">
                          {data.sender} → {data.receiver}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            data.type === "Fraud"
                              ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          }`}
                        >
                          {data.type}
                        </span>
                      </div>
                      <div className="text-gray-400">
                        Amount: <span className="text-white font-semibold">${data.amount.toLocaleString()}</span>
                      </div>
                      <div className="text-gray-400">
                        Time: <span className="text-white">{data.hour}:00 hrs</span>
                      </div>
                      <div className="text-gray-400">
                        Prior Txs: <span className="text-white">{data.prevTx}</span>
                      </div>
                      <div className="text-gray-400">
                        Location: <span className="text-white">{data.location}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter name="Legitimate" data={scatterLegitData} fill="#10b981" />
              <Scatter name="Fraud" data={scatterFraudData} fill="#f97316" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. GEOGRAPHIC RISK BREAKDOWN */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
              <Globe className="w-4 h-4 text-orange-400" />
              Jurisdiction & Cross-Border Risk Matrix
            </h3>
            <p className="text-[11px] text-gray-400">Breakdown of legitimate vs flagged transactions across key jurisdictions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {locationData.map((item) => (
            <div key={item.location} className="bg-black/40 border border-white/5 p-3.5 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white text-xs font-mono">{item.location}</span>
                <span
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    Number(item.rate) > 50
                      ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                      : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  }`}
                >
                  {item.rate}% Fraud Rate
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-400 mb-1.5 font-mono">
                <span>Fraud: {item.fraud}</span>
                <span>Clean: {item.legit}</span>
              </div>
              <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden flex border border-white/5">
                <div
                  className="bg-orange-500 h-full"
                  style={{ width: `${item.rate}%` }}
                />
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${100 - Number(item.rate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
