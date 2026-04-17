export interface VideoJob {
  status: 'pending' | 'processing' | 'done' | 'error';
  progress: number; // 0-100
  videoDataUrl?: string;
  enhancedPrompt?: string;
  error?: string;
  model?: string;
  createdAt: number; // epoch ms
}

export const videoJobs = new Map<string, VideoJob>();

// Clean up completed/failed jobs older than 1 hour (runs every 30 min)
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [id, job] of videoJobs.entries()) {
    if (job.createdAt < cutoff && (job.status === 'done' || job.status === 'error')) {
      videoJobs.delete(id);
    }
  }
}, 30 * 60 * 1000);
