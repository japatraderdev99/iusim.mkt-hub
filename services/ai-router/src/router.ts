import { callOpenRouter } from "./providers/openrouter.js";
import { callImagen, wrapImagenAsChat } from "./providers/vertexai.js";

type Provider = "openrouter" | "vertexai";

interface TaskConfig {
  model: string;
  provider: Provider;
  fallbackModel?: string;
  fallbackProvider?: Provider;
}

export const TASK_CONFIG: Record<string, TaskConfig> = {
  copy:      { model: "anthropic/claude-sonnet-4-6", provider: "openrouter", fallbackModel: "anthropic/claude-sonnet-4-6", fallbackProvider: "openrouter" },
  strategy:  { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  classify:  { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  suggest:   { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  analyze:   { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  reference: { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  auto:      { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  video:     { model: "anthropic/claude-sonnet-4-6", provider: "openrouter" },
  // Image tasks: Vertex AI Imagen 4.0 primary, OpenRouter fallback
  image:     { model: "imagen-4.0-generate-001",     provider: "vertexai",  fallbackModel: "google/gemini-3.1-flash-image-preview", fallbackProvider: "openrouter" },
  image_hq:  { model: "imagen-4.0-generate-001",     provider: "vertexai",  fallbackModel: "google/gemini-3.1-flash-image-preview", fallbackProvider: "openrouter" },
  frame:     { model: "imagen-4.0-generate-001",     provider: "vertexai",  fallbackModel: "google/gemini-3.1-flash-image-preview", fallbackProvider: "openrouter" },
};

export const COST_MAP: Record<string, { input: number; output: number }> = {
  "anthropic/claude-sonnet-4-6": { input: 3, output: 15 },
  "imagen-4.0-generate-001":     { input: 0, output: 0 }, // billed per image
  "google/gemini-3.1-flash-image-preview": { input: 2, output: 12 },
};

export function estimateCost(model: string, tokensIn: number, tokensOut: number): number {
  const rates = COST_MAP[model] || { input: 1, output: 4 };
  return (tokensIn * rates.input + tokensOut * rates.output) / 1_000_000;
}

export async function routeRequest(
  taskType: string,
  messages: unknown[],
  options: Record<string, unknown> = {},
): Promise<{ data: Record<string, unknown>; usedModel: string; usedProvider: Provider }> {
  const config = TASK_CONFIG[taskType] || TASK_CONFIG["auto"];

  // Image generation path: Vertex AI Imagen 4.0
  if (config.provider === "vertexai") {
    const prompt = extractPrompt(messages);
    try {
      const images = await callImagen(prompt);
      return {
        data: wrapImagenAsChat(images, config.model),
        usedModel: config.model,
        usedProvider: "vertexai",
      };
    } catch (err) {
      console.warn(`Vertex AI failed, trying fallback:`, err);
      if (config.fallbackModel && config.fallbackProvider) {
        const res = await callOpenRouter(config.fallbackModel, messages, options);
        const data = await res.json() as Record<string, unknown>;
        return { data, usedModel: config.fallbackModel, usedProvider: config.fallbackProvider };
      }
      throw err;
    }
  }

  // Text generation path: OpenRouter
  let response: Response;
  try {
    response = await callOpenRouter(config.model, messages, options);
    if (!response.ok && config.fallbackModel && config.fallbackProvider === "openrouter") {
      console.warn(`Primary model ${config.model} failed (${response.status}), trying fallback`);
      response = await callOpenRouter(config.fallbackModel, messages, options);
      const data = await response.json() as Record<string, unknown>;
      return { data, usedModel: config.fallbackModel, usedProvider: "openrouter" };
    }
  } catch (err) {
    if (config.fallbackModel && config.fallbackProvider === "openrouter") {
      response = await callOpenRouter(config.fallbackModel, messages, options);
    } else throw err;
  }

  const data = await response!.json() as Record<string, unknown>;
  return { data, usedModel: config.model, usedProvider: "openrouter" };
}

function extractPrompt(messages: unknown[]): string {
  const msgs = messages as Array<{ role: string; content: unknown }>;
  const last = msgs.at(-1);
  if (!last) return "";
  if (typeof last.content === "string") return last.content;
  if (Array.isArray(last.content)) {
    const textPart = last.content.find((p: { type: string; text?: string }) => p.type === "text");
    return textPart?.text || "";
  }
  return "";
}
