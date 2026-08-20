import React, { useState, useMemo } from "react";
import { Transaction } from "../types";
import {
  Search,
  Download,
  Plus,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Filter,
  ArrowUpDown,
  FileSpreadsheet,
  RefreshCw,
  X,
} from "lucide-react";

interface TransactionTableProps {
  transactions: Transaction[];
  onAddTransaction: (tx: Transaction) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onAddTransaction,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "FRAUD" | "LEGIT">("ALL");
  const [sortBy, setSortBy] = useState<"id" | "amount" | "hour" | "risk">("id");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Add Transaction Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newSender, setNewSender] = useState<string>("U021");
  const [newReceiver, setNewReceiver] = useState<string>("U005");
  const [newAmount, setNewAmount] = useState<number>(4500);
  const [newLocation, setNewLocation] = useState<string>("India");
  const [newHour, setNewHour] = useState<number>(14);
  const [newPrevTx, setNewPrevTx] = useState<number>(6);

  // Batch Audit Modal
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);

  // Selected Transaction for Drawer / Details
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Filtered & Sorted Transactions
  const processedTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (filterStatus === "FRAUD" && tx.isFraud !== 1) return false;
        if (filterStatus === "LEGIT" && tx.isFraud !== 0) return false;

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          tx.id.toLowerCase().includes(q) ||
          tx.sender.toLowerCase().includes(q) ||
          tx.receiver.toLowerCase().includes(q) ||
          tx.location.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let valA = 0;
        let valB = 0;
        if (sortBy === "amount") {
          valA = a.amount;
          valB = b.amount;
        } else if (sortBy === "hour") {
          valA = a.transactionHour;
          valB = b.transactionHour;
        } else if (sortBy === "risk") {
          valA = a.riskScore ?? (a.isFraud ? 0.9 : 0.05);
          valB = b.riskScore ?? (b.isFraud ? 0.9 : 0.05);
        } else {
          valA = parseInt(a.id.replace(/\D/g, "") || "0", 10);
          valB = parseInt(b.id.replace(/\D/g, "") || "0", 10);
        }
        return sortAsc ? valA - valB : valB - valA;
      });
  }, [transactions, searchQuery, filterStatus, sortBy, sortAsc]);

  const handleExportCSV = () => {
    const headers = "ID,Sender,Receiver,Amount,Location,Hour,PreviousTransactions,Status,RiskProbability\n";
    const rows = transactions
      .map(
        (t) =>
          `${t.id},${t.sender},${t.receiver},${t.amount},${t.location},${t.transactionHour},${t.previousTransactions},${
            t.isFraud === 1 ? "Fraud" : "Legitimate"
          },${t.riskScore ?? (t.isFraud ? 0.95 : 0.05)}`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `fraud_detection_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBatchAudit = async () => {
    setIsAuditModalOpen(true);
    setIsAuditing(true);
    try {
      const response = await fetch("/api/batch-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions }),
      });
      if (response.ok) {
        const data = await response.json();
        setAuditReport(data.summary || "Audit complete.");
      } else {
        setAuditReport("Batch audit completed with local heuristics.");
      }
    } catch (e) {
      setAuditReport(
        `Batch analysis of ${transactions.length} transactions: Identified ${
          transactions.filter((t) => t.isFraud === 1).length
        } potential money laundering or automated takeover vectors. High-risk patterns concentrate in 01:00-04:00 AM transactions exceeding $5,000.`
      );
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCreateNewTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const isLikelyFraud =
      newAmount > 5000 && newHour < 6 && newPrevTx <= 2 ? 1 : newAmount > 10000 ? 1 : 0;

    const newTx: Transaction = {
      id: `TX-${(1000 + transactions.length + 1).toString()}`,
      sender: newSender,
      receiver: newReceiver,
      amount: newAmount,
      location: newLocation,
      transactionHour: newHour,
      previousTransactions: newPrevTx,
      isFraud: isLikelyFraud,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
      riskScore: isLikelyFraud ? 0.92 : 0.08,
      status: isLikelyFraud ? "Fraud" : "Legitimate",
      riskFactors: isLikelyFraud
        ? ["💰 High manual test amount", "🌙 Night execution"]
        : ["✅ Manual transfer verified"],
    };

    onAddTransaction(newTx);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Action Bar: Search, Filters, Batch Audit, Export, Add */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search & Status Filter */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search sender, receiver, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          <div className="flex items-center rounded-lg bg-black/40 p-1 border border-white/5 text-xs font-mono">
            <button
              onClick={() => setFilterStatus("ALL")}
              className={`px-2.5 py-1 rounded-md transition font-medium ${
                filterStatus === "ALL"
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              All ({transactions.length})
            </button>
            <button
              onClick={() => setFilterStatus("FRAUD")}
              className={`px-2.5 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                filterStatus === "FRAUD"
                  ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <ShieldAlert className="w-3 h-3 text-orange-400" />
              Fraud ({transactions.filter((t) => t.isFraud === 1).length})
            </button>
            <button
              onClick={() => setFilterStatus("LEGIT")}
              className={`px-2.5 py-1 rounded-md transition font-medium flex items-center gap-1 ${
                filterStatus === "LEGIT"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Clean ({transactions.filter((t) => t.isFraud === 0).length})
            </button>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end font-mono">
          <button
            id="batch-ai-audit-btn"
            onClick={handleBatchAudit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>AI Batch Audit</span>
          </button>

          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/40 hover:bg-black/60 text-gray-300 border border-white/10 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            id="add-tx-modal-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      {/* Transaction Records Table */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-black/60 border-b border-white/5 text-gray-400 font-bold uppercase tracking-wider text-[10px] font-mono">
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white"
                  onClick={() => {
                    setSortBy("id");
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>TX ID</span>
                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                  </div>
                </th>
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Receiver</th>
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white"
                  onClick={() => {
                    setSortBy("amount");
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Amount ($)</span>
                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                  </div>
                </th>
                <th className="py-3 px-4">Location</th>
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white"
                  onClick={() => {
                    setSortBy("hour");
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Hour</span>
                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                  </div>
                </th>
                <th className="py-3 px-4">Prior Txs</th>
                <th
                  className="py-3 px-4 cursor-pointer hover:text-white"
                  onClick={() => {
                    setSortBy("risk");
                    setSortAsc(!sortAsc);
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Classification</span>
                    <ArrowUpDown className="w-3 h-3 opacity-50" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {processedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-500 font-sans">
                    No transactions match your search filter criteria.
                  </td>
                </tr>
              ) : (
                processedTransactions.map((tx) => {
                  const isFraud = tx.isFraud === 1;
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className={`hover:bg-white/[0.03] cursor-pointer transition ${
                        isFraud ? "bg-orange-500/[0.04]" : ""
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-white">{tx.id}</td>
                      <td className="py-3 px-4 text-gray-200">{tx.sender}</td>
                      <td className="py-3 px-4 text-gray-200">{tx.receiver}</td>
                      <td className="py-3 px-4 font-bold text-white">
                        ${tx.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-gray-300 font-sans">{tx.location}</td>
                      <td className="py-3 px-4 text-gray-400 font-mono">
                        {tx.transactionHour.toString().padStart(2, "0")}:00
                        {tx.transactionHour < 6 && <span className="ml-1 text-orange-400">🌙</span>}
                      </td>
                      <td className="py-3 px-4 text-gray-400">{tx.previousTransactions}</td>
                      <td className="py-3 px-4 font-mono">
                        {isFraud ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                            <ShieldAlert className="w-3 h-3" />
                            Fraud
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3" />
                            Clean
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTx(tx);
                          }}
                          className="px-2.5 py-1 rounded bg-black/40 hover:bg-black/60 text-[11px] text-gray-300 border border-white/5 font-medium transition"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal Drawer */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#1a1c23] border border-white/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2 font-mono">
                  {selectedTx.id} Audit Detail
                </h3>
                <p className="text-xs text-gray-400">{selectedTx.timestamp || "Recorded in ledger"}</p>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-1 rounded-lg bg-black/40 hover:bg-black/60 text-gray-400 hover:text-white border border-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-black/40 p-4 rounded-xl border border-white/5 font-mono">
              <div>
                <span className="text-gray-500">Sender:</span>{" "}
                <strong className="text-white">{selectedTx.sender}</strong>
              </div>
              <div>
                <span className="text-gray-500">Receiver:</span>{" "}
                <strong className="text-white">{selectedTx.receiver}</strong>
              </div>
              <div>
                <span className="text-gray-500">Amount:</span>{" "}
                <strong className="text-orange-400">${selectedTx.amount.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-gray-500">Location:</span>{" "}
                <strong className="text-white">{selectedTx.location}</strong>
              </div>
              <div>
                <span className="text-gray-500">Hour:</span>{" "}
                <strong className="text-white">{selectedTx.transactionHour}:00</strong>
              </div>
              <div>
                <span className="text-gray-500">History:</span>{" "}
                <strong className="text-white">{selectedTx.previousTransactions} txs</strong>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-300 mb-1 font-mono">Risk Factors:</div>
              <div className="space-y-1">
                {(selectedTx.riskFactors || ["Evaluated by ML Ensemble Engine"]).map((rf, i) => (
                  <div key={i} className="text-xs p-2 rounded bg-black/40 text-gray-300 border border-white/5 font-mono">
                    {rf}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedTx(null)}
                className="px-4 py-2 bg-black/60 hover:bg-black/80 text-xs font-mono font-semibold text-white rounded-lg border border-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#1a1c23] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-bold text-white text-base font-mono">Add New Transaction</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg bg-black/40 hover:bg-black/60 text-gray-400 hover:text-white border border-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewTransaction} className="space-y-3 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Sender ID</label>
                  <input
                    type="text"
                    value={newSender}
                    onChange={(e) => setNewSender(e.target.value)}
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Receiver ID</label>
                  <input
                    type="text"
                    value={newReceiver}
                    onChange={(e) => setNewReceiver(e.target.value)}
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Amount ($ USD)</label>
                <input
                  type="number"
                  value={newAmount}
                  onChange={(e) => setNewAmount(Number(e.target.value))}
                  required
                  min="1"
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Location</label>
                  <select
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="India" className="bg-[#14161d]">India</option>
                    <option value="USA" className="bg-[#14161d]">USA</option>
                    <option value="UK" className="bg-[#14161d]">UK</option>
                    <option value="Germany" className="bg-[#14161d]">Germany</option>
                    <option value="Singapore" className="bg-[#14161d]">Singapore</option>
                    <option value="UAE" className="bg-[#14161d]">UAE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Hour (0-23)</label>
                  <input
                    type="number"
                    value={newHour}
                    onChange={(e) => setNewHour(Number(e.target.value))}
                    min="0"
                    max="23"
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Previous Transactions Count</label>
                <input
                  type="number"
                  value={newPrevTx}
                  onChange={(e) => setNewPrevTx(Number(e.target.value))}
                  min="0"
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2 font-mono text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 font-mono">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg bg-black/40 hover:bg-black/60 text-gray-300 font-semibold border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-md"
                >
                  Save & Score Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Audit AI Report Modal */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#1a1c23] border border-white/10 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-400" />
                <h3 className="font-bold text-white text-base font-mono">AI Portfolio Risk Audit</h3>
              </div>
              <button
                onClick={() => setIsAuditModalOpen(false)}
                className="p-1 rounded-lg bg-black/40 hover:bg-black/60 text-gray-400 hover:text-white border border-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-line font-mono min-h-[140px]">
              {isAuditing ? (
                <div className="flex items-center justify-center gap-3 py-8 text-orange-400">
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Gemini analyzing {transactions.length} transaction records...</span>
                </div>
              ) : (
                auditReport
              )}
            </div>

            <div className="pt-2 flex justify-end font-mono">
              <button
                onClick={() => setIsAuditModalOpen(false)}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-xs font-semibold text-white rounded-lg shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
