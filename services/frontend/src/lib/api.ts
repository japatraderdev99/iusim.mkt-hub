/**
 * API client for Cloud Run creative services.
 * Replaces Supabase edge function calls.
 */

const CREATIVE_URL = process.env.NEXT_PUBLIC_CREATIVE_SERVICE_URL || '';
const AI_ROUTER_URL = process.env.NEXT_PUBLIC_AI_ROUTER_URL || '';
const SECRET = process.env.NEXT_PUBLIC_API_SECRET || '';

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${SECRET}`,
});

async function post<T>(baseUrl: string, path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  if (data?.error) throw new Error(data.error);
  return data as T;
}

// ── Carousel Visual (5 slides, #E8603C brand) ─────────────────────────────
export async function generateCarouselVisual(params: {
  context?: string;
  angle?: string;
  persona?: string;
  channel?: string;
  tone?: string;
  user_id?: string;
}) {
  return post<{ carousel: import('@/types').CarouselOutput; autonomous: boolean }>(
    CREATIVE_URL, '/generate-carousel-visual', params as Record<string, unknown>,
  );
}

// ── Narrative Carousel (7-10 slides, editorial storytelling) ───────────────
export async function generateNarrativeCarousel(params: {
  topic?: string;
  audience_angle?: string;
  tone?: string;
  channel?: string;
  num_slides?: number;
  researchData?: string;
  user_id?: string;
}) {
  return post<{ carousel: import('@/types').NarrativeCarouselOutput; autonomous: boolean }>(
    CREATIVE_URL, '/generate-narrative-carousel', params as Record<string, unknown>,
  );
}

// ── Slide Image (Imagen 4.0 via Vertex AI) ────────────────────────────────
export async function generateSlideImage(params: {
  imagePrompt: string;
  user_id?: string;
}): Promise<{ imageDataUrl: string | null; imageUrl: string | null; imageBase64: string | null; model: string }> {
  return post(CREATIVE_URL, '/generate-slide-image', params as Record<string, unknown>);
}

// ── AI Router (general text tasks) ───────────────────────────────────────
export async function callAIRouter(params: {
  task_type: string;
  messages: Array<{ role: string; content: string }>;
  options?: Record<string, unknown>;
  user_id?: string;
}) {
  return post(AI_ROUTER_URL, '/ai-router', params as Record<string, unknown>);
}

// ── Video Generation (Veo 3.0 via Vertex AI) ─────────────────────────────
export async function generateVideo(params: {
  prompt: string;
  mode: 'text-to-video' | 'image-to-video';
  imageBase64?: string;
  imageMimeType?: string;
  aspectRatio?: '16:9' | '9:16';
  duration?: 4 | 6 | 8;
  resolution?: '720p' | '1080p';
  model?: string;
  enhancedPrompt?: boolean;
  user_id?: string;
}): Promise<{ jobId: string; status: string; model: string }> {
  return post(CREATIVE_URL, '/generate-video', params as Record<string, unknown>);
}

export async function getVideoStatus(jobId: string): Promise<{
  status: 'pending' | 'processing' | 'done' | 'error' | 'expired';
  progress: number;
  videoDataUrl?: string;
  enhancedPrompt?: string;
  error?: string;
}> {
  const res = await fetch(`${CREATIVE_URL}/video-status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SECRET}`,
    },
    body: JSON.stringify({ jobId }),
  });
  // 404 = job expired from server memory (Cloud Run scaled down or > 1h)
  if (res.status === 404) return { status: 'expired', progress: 0 };
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  return data;
}
