import { GoogleAuth } from "google-auth-library";

const PROJECT = process.env.GCP_PROJECT || "future-shuttle-493609-h5";
const LOCATION = "us-central1";
const IMAGEN_MODEL = "imagen-4.0-generate-001";

const auth = new GoogleAuth({
  scopes: ["https://www.googleapis.com/auth/cloud-platform"],
});

export async function callImagen(
  prompt: string,
  sampleCount = 1,
): Promise<{ base64: string; mimeType: string }[]> {
  const client = await auth.getClient();
  const token = await client.getAccessToken();

  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/${IMAGEN_MODEL}:predict`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: { sampleCount },
    }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`Vertex AI Imagen error (${res.status}): ${err}`);
  }

  const data = await res.json() as {
    predictions: Array<{ bytesBase64Encoded: string; mimeType: string }>;
  };

  return data.predictions.map((p) => ({
    base64: p.bytesBase64Encoded,
    mimeType: p.mimeType || "image/png",
  }));
}

// Returns an OpenAI-compatible response wrapping Imagen output
export function wrapImagenAsChat(
  images: { base64: string; mimeType: string }[],
  model: string,
): Record<string, unknown> {
  const content = images
    .map((img) => `data:${img.mimeType};base64,${img.base64}`)
    .join("\n");
  return {
    choices: [{ message: { role: "assistant", content }, finish_reason: "stop" }],
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    model,
  };
}
