import React, { useState } from "react";
import {
  GitFork,
  Cpu,
  Layers,
  Binary,
  Network,
  Sparkles,
  ShieldAlert,
  ArrowDown,
  Terminal,
  CheckCircle2,
  Code2,
  Database,
} from "lucide-react";

export const PipelineArchitecture: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState<number>(0);

  const PIPELINE_STEPS = [
    {
      step: 1,
      title: "Transaction Ingestion & Normalization",
      icon: Terminal,
      color: "from-blue-500 to-indigo-600",
      description: "Real-time streaming ingestion of sender, receiver, amount, timestamp, and location attributes.",
      tech: "Pandas DataFrame / TypeScript Stream",
      details:
        "Validates input payloads, parses ISO 20022 schemas, cleans anomalies, and extracts time-of-day feature vectors. Rejects malformed records in <1ms.",
      codeSnippet: `df = pd.DataFrame(data)\ndf['location_encoded'] = location_encoder.fit_transform(df['location'])`,
    },
    {
      step: 2,
      title: "Scikit-Learn Machine Learning Classifier",
      icon: Cpu,
      color: "from-indigo-500 to-purple-600",
      description: "Trained Random Forest ensemble evaluates non-linear multi-dimensional risk scores.",
      tech: "RandomForestClassifier (n_estimators=150)",
      details:
        "Combines weighted feature branches: Amount scaling (35%), Hour anomaly (30%), Account history count (25%), and Cross-border jurisdiction risk (10%). Produces calibrated probability score.",
      codeSnippet: `model = RandomForestClassifier(n_estimators=150, random_state=42)\nprobability = model.predict_proba(X_features)[0][1]`,
    },
    {
      step: 3,
      title: "Bloom Filter Fast Membership Check",
      icon: Binary,
      color: "from-purple-500 to-pink-600",
      description: "Probabilistic bit vector enables instantaneous O(1) entity existence validation.",
      tech: "Dual-Hash Bloom Filter (m=1000, k=2)",
      details:
        "Guarantees zero false negatives. If an entity is not present in the bit array, it is rejected immediately before executing expensive graph BFS traversals.",
      codeSnippet: `class BloomFilter:\n  def contains(self, value):\n    return self.bits[self.hash1(value)] and self.bits[self.hash2(value)]`,
    },
    {
      step: 4,
      title: "BFS Transaction Graph Forensics",
      icon: Network,
      color: "from-pink-500 to-rose-600",
      description: "Shortest-path BFS traversal identifies fund routing syndicates, mule rings, and cycles.",
      tech: "Breadth-First Search (Queue Traversal)",
      details:
        "Discovers multi-hop laundering chains (e.g. U001 → U002 → ... → U020). Gated by the Bloom filter to ensure optimal graph search execution in O(V + E) complexity.",
      codeSnippet: `def find_connection(self, start, target):\n  queue = deque([start])\n  while queue:\n    curr = queue.popleft() ...`,
    },
    {
      step: 5,
      title: "Multi-Signal Fraud Risk Scoring Engine",
      icon: ShieldAlert,
      color: "from-rose-500 to-amber-600",
      description: "Ensemble synthesizes ML probability, graph connections, and heuristic rule flags.",
      tech: "Rule Engine & Dynamic Thresholding",
      details:
        "Evaluates high-amount thresholds (>$5k), midnight time windows (<06:00), account trust baselines, and network connection boosts to trigger 🚨 FRAUD or ✅ SAFE status.",
      codeSnippet: `prediction = 1 if probability >= 0.50 else 0\nrisk_factors.append("High amount") if amount > 5000 else None`,
    },
    {
      step: 6,
      title: "Gemini AI Risk Explanation & SAR Report",
      icon: Sparkles,
      color: "from-amber-500 to-emerald-600",
      description: "Large Language Model generates executive forensic narrative and compliance advice.",
      tech: "Google GenAI SDK (Gemini 3.7 Flash)",
      details:
        "Translates mathematical feature weights and network paths into human-readable compliance summaries for financial intelligence units and automated Suspicious Activity Reports (SAR).",
      codeSnippet: `ai = GoogleGenAI(apiKey=GEMINI_API_KEY)\nresponse = ai.models.generateContent(model='gemini-3.7-flash', contents=prompt)`,
    },
    {
      step: 7,
      title: "Real-Time Interactive Analytics & Live Stream",
      icon: Layers,
      color: "from-emerald-500 to-cyan-600",
      description: "Responsive dashboard with Plotly/Recharts metrics, live tickers, and manual actions.",
      tech: "Streamlit / React 19 + Tailwind CSS",
      details:
        "Live interactive simulation, scatter plot patterns, amount distribution histograms, force-directed network graph, and downloadable audit ledgers.",
      codeSnippet: `st.metric("Fraud Probability", f"{prob*100:.2f}%")\nst.plotly_chart(fig, use_container_width=True)`,
    },
  ];

  const TECH_STACK = [
    {
      name: "Python 3 & TypeScript",
      role: "Core runtime execution & API services",
      desc: "Robust algorithmic backbones for financial calculations and real-time processing.",
    },
    {
      name: "Pandas & Data Processing",
      role: "Structured tabular analysis",
      desc: "Normalizes transaction schemas, encodes categorical features, and computes aggregate statistics.",
    },
    {
      name: "Scikit-Learn Random Forest",
      role: "Supervised machine learning",
      desc: "150 decision tree estimators trained to predict fraudulent transfer probabilities.",
    },
    {
      name: "Bloom Filter (Probabilistic)",
      role: "Sub-millisecond entity lookup",
      desc: "Dual-hash space-efficient structure with mathematical zero false negative guarantees.",
    },
    {
      name: "Graph BFS (Breadth-First Search)",
      role: "Money mule network traversal",
      desc: "Discovers structured laundering rings, smurfing paths, and cyclic fund flows.",
    },
    {
      name: "Gemini 3.7 Flash API",
      role: "Forensic reasoning & SAR generation",
      desc: "Synthesizes multi-modal risk vectors into compliant, audit-ready regulatory briefs.",
    },
    {
      name: "Plotly & Recharts",
      role: "Interactive visual analytics",
      desc: "Real-time scatter plots, amount histograms, and risk pattern cluster diagrams.",
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. PIPELINE WORKFLOW OVERVIEW */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 font-mono">
              <GitFork className="w-5 h-5 text-orange-400" />
              Fraud Detection Architecture Pipeline
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              End-to-end dataflow from incoming transaction ingestion to AI compliance explanation
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded bg-black/40 text-gray-300 border border-white/10">
            7 Stages
          </span>
        </div>

        {/* Step Flow Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 mb-6">
          {PIPELINE_STEPS.map((s, idx) => {
            const isCurrent = selectedStep === idx;
            const Icon = s.icon;
            return (
              <button
                key={s.step}
                onClick={() => setSelectedStep(idx)}
                className={`p-3 rounded-xl border text-left transition-all relative ${
                  isCurrent
                    ? "bg-black/60 border-orange-500 shadow-md ring-1 ring-orange-500/50"
                    : "bg-black/40 border-white/5 hover:bg-black/60 hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center text-white shadow-sm`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-gray-400">
                    #{s.step}
                  </span>
                </div>
                <div className="font-bold text-xs text-white line-clamp-1 font-mono">{s.title}</div>
                <p className="text-[10px] text-gray-400 mt-1 line-clamp-1 font-mono">{s.tech}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Step Deep Dive Card */}
        <div className="bg-black/40 p-5 rounded-xl border border-white/5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${PIPELINE_STEPS[selectedStep].color} flex items-center justify-center text-white font-bold font-mono`}
              >
                {PIPELINE_STEPS[selectedStep].step}
              </div>
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base font-mono">
                  {PIPELINE_STEPS[selectedStep].title}
                </h3>
                <span className="text-xs text-orange-400 font-mono">
                  {PIPELINE_STEPS[selectedStep].tech}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono text-gray-400 bg-black/60 px-3 py-1 rounded-full border border-white/5">
              Latency: &lt;5ms
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-300 font-mono">Technical Details:</div>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                {PIPELINE_STEPS[selectedStep].details}
              </p>
              <div className="text-xs text-gray-400 pt-1 font-mono">
                <strong className="text-gray-300">Core Objective:</strong> {PIPELINE_STEPS[selectedStep].description}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-300 mb-1.5 flex items-center gap-1.5 font-mono">
                <Code2 className="w-3.5 h-3.5 text-orange-400" />
                Algorithm Implementation Snippet:
              </div>
              <pre className="bg-black/60 p-3.5 rounded-lg text-[11px] font-mono text-gray-200 overflow-x-auto border border-white/10">
                <code>{PIPELINE_STEPS[selectedStep].codeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TECHNOLOGY STACK EXPLORER */}
      <div className="bg-[#1a1c23] border border-white/5 rounded-xl p-6 shadow-sm">
        <div className="border-b border-white/5 pb-3 mb-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2 font-mono">
            <Layers className="w-4 h-4 text-orange-400" />
            Technologies & Algorithms Used
          </h2>
          <p className="text-xs text-gray-400">
            Comprehensive breakdown of the fraud detection stack
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TECH_STACK.map((tech, i) => (
            <div key={i} className="bg-black/40 p-4 rounded-xl border border-white/5 space-y-1.5">
              <div className="font-bold text-sm text-white font-mono">{tech.name}</div>
              <div className="text-xs font-mono text-orange-400">{tech.role}</div>
              <p className="text-xs text-gray-400 leading-relaxed">{tech.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
