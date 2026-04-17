import { Router } from "express";
import { videoJobs } from "../shared/videoJobs.js";

const router = Router();

router.post("/", (req, res) => {
  const { jobId } = req.body as { jobId?: string };
  if (!jobId) return res.status(400).json({ error: "jobId é obrigatório" });

  const job = videoJobs.get(jobId);
  if (!job) return res.status(404).json({ error: "Job não encontrado" });

  const response: Record<string, unknown> = {
    status: job.status,
    progress: job.progress,
  };
  if (job.enhancedPrompt) response.enhancedPrompt = job.enhancedPrompt;
  if (job.status === 'done')  response.videoDataUrl = job.videoDataUrl;
  if (job.status === 'error') response.error = job.error;

  return res.json(response);
});

export default router;
