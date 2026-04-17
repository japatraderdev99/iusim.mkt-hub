import { Router } from "express";
import { GoogleAuth } from "google-auth-library";
import { logUsage } from "../shared/strategy.js";

const router = Router();
const PROJECT = process.env.GCP_PROJECT || "future-shuttle-493609-h5";
const LOCATION = "us-central1";
const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-platform"] });

const STYLE_SUFFIX = `Brazilian editorial photography — warm, authentic, real. Mandatory color grading: warm amber/golden tones. Choose style: (A) DOCUMENTARY — candid moment in real Brazilian setting: apartment with city view through window, neighborhood workshop or storefront, cobblestone street at golden hour, Brazilian interior with late-afternoon light. Subject caught naturally mid-action. (B) EDITORIAL PORTRAIT — subject facing camera holding profession tool, warm neutral textured background (sandy taupe, aged plaster, kraft paper), soft warm diffused light. Both: authentic Brazilian person diverse phenotype, casual clothing appropriate to work (camiseta, jeans, simple work clothes — NEVER corporate suit), genuine warm expression, photorealistic. STRICTLY AVOID: glass office, co-working neon, Apple laptop white desk, cold strobe, corporate headshot, generic American stock. No text, no logos.`;

async function callImagen4(prompt: string): Promise<string | null> {
  try {
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/imagen-4.0-generate-001:predict`;
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ instances: [{ prompt }], parameters: { sampleCount: 1, aspectRatio: "1:1" } }),
    });
    if (!res.ok) { console.warn("Imagen4 error:", res.status, await res.text().catch(() => "")); return null; }
    const data = await res.json() as { predictions?: Array<{ bytesBase64Encoded: string; mimeType: string }> };
    const p = data.predictions?.[0];
    if (!p?.bytesBase64Encoded) return null;
    return `data:${p.mimeType || "image/png"};base64,${p.bytesBase64Encoded}`;
  } catch (e) { console.warn("Imagen4 exception:", e); return null; }
}

async function callOpenRouterImage(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json",
        "HTTP-Referer": "https://dqef.app", "X-Title": "DQEF Studio",
      },
      body: JSON.stringify({ model: "google/gemini-3.1-flash-image-preview", stream: false, modalities: ["image"], messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) { console.warn("OpenRouter image error:", res.status); return null; }
    const data = await res.json() as Record<string, unknown>;
    const choice = (data.choices as Record<string, unknown>[])?.[0];
    const message = choice?.message as Record<string, unknown> | undefined;
    const images = message?.images as Array<Record<string, unknown>> | undefined;
    if (Array.isArray(images) && images.length > 0) {
      const img = images[0];
      const urlObj = img.image_url as { url?: string } | undefined;
      if (urlObj?.url) return urlObj.url;
      if (typeof img.b64_json === "string") return `data:image/png;base64,${img.b64_json}`;
    }
    const content = message?.content;
    if (typeof content === "string" && content.startsWith("data:image/")) return content;
    return null;
  } catch (e) { console.warn("OpenRouter image exception:", e); return null; }
}

router.post("/", async (req, res) => {
  const { imagePrompt, user_id } = req.body;
  if (!imagePrompt) return res.status(400).json({ error: "imagePrompt é obrigatório" });

  const styledPrompt = `${imagePrompt}. ${STYLE_SUFFIX}`;
  let imageDataUrl: string | null = null;
  let modelUsed = "";

  imageDataUrl = await callImagen4(styledPrompt);
  if (imageDataUrl) modelUsed = "imagen-4.0-generate-001";

  if (!imageDataUrl) {
    imageDataUrl = await callOpenRouterImage(styledPrompt);
    if (imageDataUrl) modelUsed = "google/gemini-3.1-flash-image-preview";
  }

  if (!imageDataUrl) return res.status(500).json({ error: "Não foi possível gerar a imagem." });

  logUsage({ user_id, function_name: "generate-slide-image", task_type: "image", model_used: modelUsed, provider: modelUsed.includes("imagen") ? "vertexai" : "openrouter", success: true });

  const isBase64 = imageDataUrl.startsWith("data:");
  return res.json({
    imageDataUrl: isBase64 ? imageDataUrl : null,
    imageUrl: !isBase64 ? imageDataUrl : null,
    imageBase64: isBase64 ? imageDataUrl.replace(/^data:image\/\w+;base64,/, "") : null,
    model: modelUsed,
  });
});

export default router;
