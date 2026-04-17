import express from "express";
import { routeRequest, estimateCost } from "./router.js";
import { logUsage } from "./db.js";

const app = express();
app.use(express.json({ limit: "10mb" }));

// CORS
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

// Auth middleware
function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Não autorizado" });
  }
  const token = authHeader.replace("Bearer ", "");
  const validToken = process.env.API_SECRET;
  if (!validToken || token !== validToken) {
    return res.status(401).json({ error: "Token inválido" });
  }
  next();
}

// Health check (sem auth — usado pelo Cloud Run)
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Main route
app.post("/ai-router", authenticate, async (req, res) => {
  const startTime = Date.now();
  const { task_type, messages, options = {}, user_id, function_name = "ai-router" } = req.body;

  if (!task_type || !messages) {
    return res.status(400).json({ error: "task_type e messages são obrigatórios" });
  }

  try {
    const { data, usedModel, usedProvider } = await routeRequest(task_type, messages, options);

    const latencyMs = Date.now() - startTime;
    const usage = data.usage as { prompt_tokens?: number; completion_tokens?: number } | undefined;
    const tokensIn = usage?.prompt_tokens || 0;
    const tokensOut = usage?.completion_tokens || 0;
    const costEstimate = estimateCost(usedModel, tokensIn, tokensOut);

    // Log async — nao bloqueia a resposta
    logUsage({ user_id, function_name, task_type, model_used: usedModel, provider: usedProvider,
      tokens_input: tokensIn, tokens_output: tokensOut, cost_estimate: costEstimate,
      latency_ms: latencyMs, success: true,
    });

    return res.json({
      ...data,
      _meta: { model: usedModel, provider: usedProvider, task_type, latency_ms: latencyMs, cost_estimate: costEstimate },
    });
  } catch (err) {
    const latencyMs = Date.now() - startTime;
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    console.error("AI Router error:", message);

    logUsage({ user_id, function_name, task_type, model_used: "unknown", provider: "unknown",
      tokens_input: 0, tokens_output: 0, cost_estimate: 0, latency_ms: latencyMs, success: false,
    });

    if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
      return res.status(429).json({ error: "Rate limit atingido. Aguarde." });
    }
    return res.status(500).json({ error: message });
  }
});

const PORT = parseInt(process.env.PORT || "8080");
app.listen(PORT, () => console.log(`AI Router rodando na porta ${PORT}`));
