import express from "express";
import generateSlideImage from "./routes/generateSlideImage.js";
import generateNarrativeCarousel from "./routes/generateNarrativeCarousel.js";
import generateCarouselVisual from "./routes/generateCarouselVisual.js";
import generateVideo from "./routes/generateVideo.js";
import videoStatus from "./routes/videoStatus.js";

const app = express();
app.use(express.json({ limit: "50mb" })); // 50 MB for base64 image/video payloads

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token || token !== process.env.API_SECRET) {
    return res.status(401).json({ error: "Não autorizado" });
  }
  next();
}

app.get("/health", (_req, res) => res.json({ status: "ok", service: "creative-service" }));

app.use("/generate-slide-image",        authenticate, generateSlideImage);
app.use("/generate-narrative-carousel", authenticate, generateNarrativeCarousel);
app.use("/generate-carousel-visual",    authenticate, generateCarouselVisual);
app.use("/generate-video",              authenticate, generateVideo);
app.use("/video-status",                authenticate, videoStatus);

const PORT = parseInt(process.env.PORT || "8080");
app.listen(PORT, () => console.log(`Creative Service rodando na porta ${PORT}`));
