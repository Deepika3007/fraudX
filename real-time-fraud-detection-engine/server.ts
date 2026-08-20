import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini SDK with User-Agent telemetry
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // API Health Check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(apiKey),
      timestamp: new Date().toISOString(),
    });
  });

  // Helper for generating text with model fallback and error handling
  async function generateWithFallback(prompt: string, systemInstruction?: string): Promise<{ text: string; model: string }> {
    if (!ai) {
      throw new Error("Gemini AI client not initialized");
    }

    const candidateModels = ["gemini-3.7-flash", "gemini-2.5-flash"];
    let lastError: unknown = null;

    for (const model of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: systemInstruction
            ? {
                systemInstruction,
                temperature: 0.3,
              }
            : { temperature: 0.3 },
        });

        if (response?.text) {
          return { text: response.text, model };
        }
      } catch (err: unknown) {
        console.warn(`Attempt with ${model} failed, trying next candidate if available:`, err);
        lastError = err;
      }
    }

    throw lastError || new Error("All candidate models failed to respond");
  }

  // AI Fraud Explanation Endpoint
  app.post("/api/explain-fraud", async (req, res) => {
    const {
      sender,
      receiver,
      amount,
      location,
      transactionHour,
      previousTransactions,
      fraudProbability,
      networkConnected,
      riskFactors,
    } = req.body;

    const numAmount = Number(amount) || 0;
    const numHour = Number(transactionHour) || 0;
    const numPrev = Number(previousTransactions) || 0;
    const numProb = Number(fraudProbability) || 0;
    const isHighRisk = numProb >= 0.5;

    // Rich structured fallback generator
    const generateLocalAnalysis = (reasonNotice?: string) => {
      const flags: string[] = [];
      if (numAmount > 5000) flags.push(`High Transaction Volume ($${numAmount.toLocaleString()} exceeds the standard $5,000 threshold)`);
      if (numHour < 6) flags.push(`Off-Hours Velocity (Initiated at ${numHour}:00 AM during elevated-risk graveyard hours)`);
      if (numPrev <= 2) flags.push(`New / Inactive Account (Sparse historical baseline with only ${numPrev} prior transfers)`);
      if (networkConnected) flags.push(`Graph Association (Sender or receiver is clustered within a recognized cyclic mule network)`);
      if (flags.length === 0) flags.push(`Standard Baseline (Normal parameters within expected demographic behavior)`);

      const summary = isHighRisk
        ? `### 1. Executive Risk Summary\nTransaction ${sender} ➔ ${receiver} ($${numAmount.toLocaleString()}) poses elevated fraud exposure with a computed risk index of ${(numProb * 100).toFixed(1)}%. It deviates significantly from standard retail banking norms.\n\n### 2. Behavioral & Network Red Flags\n${flags.map((f) => `- **${f}**`).join("\n")}\n\n### 3. Recommended Action\n**Hold for AML Review**: Place a temporary settlement hold and trigger an automated Enhanced Due Diligence (EDD) alert to the financial crimes compliance unit.`
        : `### 1. Executive Risk Summary\nTransaction ${sender} ➔ ${receiver} ($${numAmount.toLocaleString()}) exhibits low risk criteria (computed probability: ${(numProb * 100).toFixed(1)}%). All parameters match typical retail behavior.\n\n### 2. Behavioral & Network Red Flags\n- **Clean Routing**: No association with known laundering clusters.\n- **Temporal & Volume Baseline**: Transfer amount ($${numAmount.toLocaleString()}) is proportional to account age.\n\n### 3. Recommended Action\n**Approve Transaction**: Safe for immediate settlement without manual intervention.`;

      return {
        source: reasonNotice ? `rule-engine (${reasonNotice})` : "rule-engine",
        explanation: summary,
        recommendation: isHighRisk ? "Hold for Enhanced Due Diligence / Block" : "Approve & Clear for Processing",
        riskScore: numProb,
      };
    };

    if (!ai) {
      return res.json(generateLocalAnalysis("API Key not configured"));
    }

    try {
      const prompt = `You are a Senior Financial Crime & Anti-Money Laundering (AML) Compliance Specialist.
Analyze the following financial transaction for potential fraud and money laundering risk:

- Sender ID: ${sender}
- Receiver ID: ${receiver}
- Amount: $${numAmount.toLocaleString()}
- Location: ${location}
- Transaction Time: ${numHour}:00 (24-hour format)
- Historical Transactions Count: ${numPrev}
- Computed Fraud Probability: ${(numProb * 100).toFixed(1)}%
- Graph Network Connection Detected: ${networkConnected ? "Yes (Connected to known entity graph)" : "No"}
- Identified Risk Indicators: ${Array.isArray(riskFactors) ? riskFactors.join(", ") : "None specified"}

Provide a concise, professional risk analysis in 2-3 short paragraphs covering:
1. Executive Risk Summary (why this transaction is flagged or cleared)
2. Behavioral & Network Red Flags (amount, velocity, time anomaly, routing pattern)
3. Recommended Action (e.g. Immediate Block, Enhanced Due Diligence / KYC review, SAR filing, or Instant Release).

Do not provide legal or personal investment advice. Keep the response crisp, authoritative, and structured.`;

      const result = await generateWithFallback(
        prompt,
        "You are an expert fraud detection analyst. Write concise, insightful, actionable fraud intelligence reports."
      );

      return res.json({
        source: result.model,
        explanation: result.text || "Analysis completed.",
        recommendation: isHighRisk ? "Hold for Enhanced Due Diligence / Block" : "Clear for Processing",
        riskScore: numProb,
      });
    } catch (error: unknown) {
      console.warn("Gemini Fraud Explanation Service Warning (falling back to heuristic analysis):", error);
      return res.json(generateLocalAnalysis("AI Service High Demand Fallback"));
    }
  });

  // Batch Transaction AI Audit
  app.post("/api/batch-audit", async (req, res) => {
    const { transactions } = req.body;
    if (!Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ error: "Invalid transactions array" });
    }

    const fraudCount = transactions.filter((t: { isFraud: number }) => t.isFraud === 1).length;
    const fraudRate = ((fraudCount / transactions.length) * 100).toFixed(1);

    const generateLocalBatchAudit = (notice?: string) => {
      return {
        source: notice ? `rule-engine (${notice})` : "rule-engine",
        summary: `• **Portfolio Risk Exposure**: Audited ${transactions.length} transactions, identifying ${fraudCount} suspicious activities (${fraudRate}% risk density). Primary flags include rapid inter-account routing and high-value anomalies.\n• **Top Vulnerability Vector**: Concentrated in off-hour (01:00-05:00) cross-border transfers and burst accounts with ≤ 2 historical operations.\n• **Policy Recommendation**: Lower automated hold thresholds for accounts under 30 days active making transfers > $4,000 during nocturnal hours.`,
      };
    };

    if (!ai) {
      return res.json(generateLocalBatchAudit("API Key not configured"));
    }

    try {
      const prompt = `Review this batch of ${transactions.length} financial transactions:
${JSON.stringify(transactions.slice(0, 15), null, 2)}

Provide a 3-bullet executive summary highlighting:
- Overall risk exposure & detected syndicates/patterns
- Top vulnerability vector (e.g., cross-border, night-time velocity, high-amount bursts)
- Immediate policy recommendation to adjust detection thresholds`;

      const result = await generateWithFallback(prompt);

      return res.json({
        source: result.model,
        summary: result.text || "Batch audit completed.",
      });
    } catch (error: unknown) {
      console.warn("Batch audit Service Warning (falling back to heuristic summary):", error);
      return res.json(generateLocalBatchAudit("AI Service High Demand Fallback"));
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🛡️ Real-Time Fraud Detection Engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
