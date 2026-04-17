import { Router } from "express";
import { GoogleAuth } from "google-auth-library";
import { logUsage } from "../shared/strategy.js";
import { videoJobs } from "../shared/videoJobs.js";
import crypto from "crypto";

const router = Router();

const PROJECT  = process.env.GCP_PROJECT       || "future-shuttle-493609-h5";
const LOCATION = "us-central1";
const BUCKET   = process.env.VEO_OUTPUT_BUCKET || "dqef-video-output";

const ALLOWED_MODELS = [
  "veo-3.0-generate-001",
  "veo-3.1-generate-001",
  "veo-3.1-fast-generate-001",
] as const;
const DEFAULT_MODEL = "veo-3.0-generate-001";

const auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-platform"] });

async function getToken(): Promise<string> {
  const client = await auth.getClient();
  const t = await client.getAccessToken();
  if (!t.token) throw new Error("Could not get access token");
  return t.token;
}

function modelBaseUrl(model: string) {
  return `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/${model}`;
}

async function enhancePromptWithAI(prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return prompt;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ai.mkt-hub.com",
        "X-Title": "DQEF Studio",
      },
      body: JSON.stringify({
        model: "anthropic/claude-sonnet-4-6",
        messages: [{
          role: "user",
          content: `You are an expert in AI video generation prompts for Veo. Enhance the following prompt to be cinematic, vivid, and detailed — include lighting, camera movement, mood, and visual style. Output ONLY the enhanced prompt (under 400 characters), in the same language as the input.\n\nPrompt: ${prompt}`,
        }],
        max_tokens: 150,
      }),
    });
    if (!res.ok) return prompt;
    const data = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content?.trim() || prompt;
  } catch {
    return prompt;
  }
}

async function downloadFromGCS(gcsUri: string, token: string): Promise<Buffer> {
  const withoutProto = gcsUri.replace("gs://", "");
  const slashIdx     = withoutProto.indexOf("/");
  const bucket       = withoutProto.slice(0, slashIdx);
  const object       = withoutProto.slice(slashIdx + 1);
  const encodedObj   = encodeURIComponent(object);

  const res = await fetch(
    `https://storage.googleapis.com/download/storage/v1/b/${bucket}/o/${encodedObj}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) throw new Error(`GCS download failed: ${res.status} ${await res.text().catch(() => "")}`);
  return Buffer.from(await res.arrayBuffer());
}

async function pollUntilDone(jobId: string, operationName: string, model: string, userId: string | undefined): Promise<void> {
  // Vertex AI Veo uses fetchPredictOperation (POST) for polling.
  // The model in the URL must match the model that created the operation.
  // Root cause of 400 errors was hardcoded veo-3.0 URL while user picked veo-3.1-fast.
  // Now model is dynamic — URL always matches the operation's model.
  const base = modelBaseUrl(model);
  console.log(`[video] polling started — job: ${jobId} model: ${model} op: ${operationName}`);

  const MAX_ATTEMPTS = 60; // 60 × 12s = 720s = 12 min
  let attempts = 0;

  while (attempts < MAX_ATTEMPTS) {
    await new Promise(r => setTimeout(r, 12_000));
    attempts++;

    const job = videoJobs.get(jobId);
    if (!job) return;
    job.progress = Math.min(88, Math.round((attempts / 16) * 88));

    try {
      const token = await getToken();

      // Veo API uses "operationName" field (not "name") in fetchPredictOperation
      const pollRes = await fetch(`${base}:fetchPredictOperation`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ operationName }),
      });

      if (!pollRes.ok) {
        const errBody = await pollRes.text().catch(() => "");
        console.warn(`[video] poll ${attempts} → HTTP ${pollRes.status}: ${errBody.slice(0, 250)}`);
        continue;
      }

      const pollData = await pollRes.json() as {
        done?: boolean;
        response?: {
          "@type"?: string;
          predictions?:       Array<{ videoUri?: string; mimeType?: string }>;
          generatedSamples?:  Array<{ video?: { uri?: string } }>;
        };
        error?: { message?: string; code?: number };
      };

      if (pollData.error) {
        console.error("[video] operation error:", JSON.stringify(pollData.error));
        videoJobs.set(jobId, { ...job, status: 'error', error: pollData.error.message || "Erro na geração" });
        return;
      }

      if (pollData.done) {
        // Handle both Vertex AI response formats
        const videoUri = pollData.response?.predictions?.[0]?.videoUri
          ?? pollData.response?.generatedSamples?.[0]?.video?.uri;

        console.log(`[video] done — type: ${pollData.response?.["@type"]} uri: ${videoUri}`);

        if (!videoUri) {
          console.error("[video] no URI found. Response:", JSON.stringify(pollData.response).slice(0, 400));
          videoJobs.set(jobId, { ...job, status: 'error', error: "Vídeo gerado mas URI não encontrada" });
          return;
        }

        try {
          const freshToken  = await getToken();
          const buf         = await downloadFromGCS(videoUri, freshToken);
          const videoDataUrl = `data:video/mp4;base64,${buf.toString("base64")}`;
          videoJobs.set(jobId, { ...job, status: 'done', progress: 100, videoDataUrl });
          logUsage({ user_id: userId, function_name: "generate-video", task_type: "video", model_used: model, provider: "vertexai", success: true });
          console.log(`[video] job ${jobId} complete — ${Math.round(buf.length / 1024)} KB`);
        } catch (dlErr) {
          console.error("[video] GCS download error:", dlErr);
          videoJobs.set(jobId, { ...job, status: 'error', error: "Erro ao baixar o vídeo gerado" });
        }
        return;
      }

      console.log(`[video] poll ${attempts} — running (~${job.progress}%)`);
    } catch (e) {
      console.warn(`[video] poll ${attempts} exception:`, e);
    }
  }

  const job = videoJobs.get(jobId);
  if (job) videoJobs.set(jobId, { ...job, status: 'error', error: "Timeout: geração demorou mais de 12 minutos" });
}

router.post("/", async (req, res) => {
  const {
    prompt, mode, imageBase64, imageMimeType,
    aspectRatio, duration, resolution, enhancedPrompt, model, user_id,
  } = req.body as {
    prompt?: string;
    mode?: string;
    imageBase64?: string;
    imageMimeType?: string;
    aspectRatio?: string;
    duration?: number;
    resolution?: string;
    enhancedPrompt?: boolean;
    model?: string;
    user_id?: string;
  };

  if (!prompt?.trim())
    return res.status(400).json({ error: "prompt é obrigatório" });
  if (!mode || !["text-to-video", "image-to-video"].includes(mode))
    return res.status(400).json({ error: "mode deve ser 'text-to-video' ou 'image-to-video'" });
  if (mode === "image-to-video" && !imageBase64)
    return res.status(400).json({ error: "imageBase64 é obrigatório para image-to-video" });

  const selectedModel = (ALLOWED_MODELS as readonly string[]).includes(model ?? "")
    ? (model as string)
    : DEFAULT_MODEL;

  const jobId = crypto.randomUUID();
  videoJobs.set(jobId, { status: "pending", progress: 0, model: selectedModel, createdAt: Date.now() });

  (async () => {
    try {
      let finalPrompt = prompt.trim();
      if (enhancedPrompt) finalPrompt = await enhancePromptWithAI(finalPrompt);

      const job = videoJobs.get(jobId);
      if (!job) return;
      videoJobs.set(jobId, {
        ...job,
        status: "processing",
        enhancedPrompt: finalPrompt !== prompt.trim() ? finalPrompt : undefined,
      });

      const token    = await getToken();
      const base     = modelBaseUrl(selectedModel);
      const outputPath = `gs://${BUCKET}/jobs/${jobId}/`;

      const instance: Record<string, unknown> = { prompt: finalPrompt };
      if (mode === "image-to-video" && imageBase64) {
        instance.image = { bytesBase64Encoded: imageBase64, mimeType: imageMimeType || "image/jpeg" };
      }

      const parameters: Record<string, unknown> = {
        storageUri: outputPath,
        sampleCount: 1,
        aspectRatio: aspectRatio || "16:9",
      };
      if (duration && [4, 6, 8].includes(Number(duration))) parameters.duration = Number(duration);
      if (resolution && ["720p", "1080p"].includes(resolution)) parameters.resolution = resolution;

      const submitRes = await fetch(`${base}:predictLongRunning`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ instances: [instance], parameters }),
      });

      if (!submitRes.ok) {
        const errText = await submitRes.text().catch(() => "");
        let errMsg = "Falha ao iniciar geração de vídeo";
        try { errMsg = (JSON.parse(errText) as { error?: { message?: string } }).error?.message || errMsg; } catch { /* ignore */ }
        console.error("[video] submit error:", submitRes.status, errText);
        const j = videoJobs.get(jobId);
        if (j) videoJobs.set(jobId, { ...j, status: "error", error: errMsg });
        return;
      }

      const operation = await submitRes.json() as { name: string };
      console.log("[video] submit OK — operation name:", operation.name);
      await pollUntilDone(jobId, operation.name, selectedModel, user_id);

    } catch (e) {
      console.error("[video] unexpected error:", e);
      const j = videoJobs.get(jobId);
      if (j) videoJobs.set(jobId, { ...j, status: "error", error: "Erro interno inesperado" });
    }
  })();

  return res.json({ jobId, status: "pending", model: selectedModel });
});

export default router;
