'use client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box, Typography, Tabs, Tab, TextField, Button, Chip,
  ToggleButton, ToggleButtonGroup, Switch, LinearProgress,
  Alert, IconButton, Tooltip, alpha, CircularProgress, Modal, Fade,
} from '@mui/material';
import AutoFixHighIcon    from '@mui/icons-material/AutoFixHigh';
import VideoLibraryIcon   from '@mui/icons-material/VideoLibrary';
import CloudUploadIcon    from '@mui/icons-material/CloudUpload';
import DownloadIcon       from '@mui/icons-material/Download';
import SmartphoneIcon     from '@mui/icons-material/Smartphone';
import DesktopWindowsIcon from '@mui/icons-material/DesktopWindows';
import DeleteIcon         from '@mui/icons-material/Delete';
import PlayCircleIcon     from '@mui/icons-material/PlayCircle';
import AddIcon            from '@mui/icons-material/Add';
import CloseIcon          from '@mui/icons-material/Close';
import ErrorOutlineIcon   from '@mui/icons-material/ErrorOutline';
import ReplayIcon         from '@mui/icons-material/Replay';
import { useAuth }        from '@/contexts/AuthContext';
import { generateVideo, getVideoStatus } from '@/lib/api';

// ─── Model definitions ────────────────────────────────────────────────────────
const MODELS = {
  'veo-3.0-generate-001': {
    label:    'Veo 3.0',
    tagLabel: null as string | null,
    tagColor: '' as string,
    desc:     'Qualidade equilibrada',
    pricePerSec: 0.15, // USD approx
  },
  'veo-3.1-generate-001': {
    label:    'Veo 3.1',
    tagLabel: 'MELHOR',
    tagColor: '#00A7B5',
    desc:     'Máxima qualidade e realismo',
    pricePerSec: 0.28,
  },
  'veo-3.1-fast-generate-001': {
    label:    'Veo 3.1 Fast',
    tagLabel: 'RÁPIDO',
    tagColor: '#34A853',
    desc:     'Mais veloz e eficiente',
    pricePerSec: 0.20,
  },
} as const;
type ModelId = keyof typeof MODELS;

// ─── Types ────────────────────────────────────────────────────────────────────
type Mode        = 'text-to-video' | 'image-to-video';
type AspectRatio = '16:9' | '9:16';
type Duration    = 4 | 6 | 8;
type Resolution  = '720p' | '1080p';
type JobStatus   = 'processing' | 'done' | 'error' | 'expired';

interface VideoEntry {
  id:              string;
  status:          JobStatus;
  progress:        number;
  prompt:          string;
  originalPrompt:  string;
  aspectRatio:     AspectRatio;
  duration:        Duration;
  resolution:      Resolution;
  model:           ModelId;
  videoDataUrl?:   string;
  error?:          string;
  createdAt:       number;
}

// ─── Module-level cache — survives Next.js client-side navigation ─────────────
const videoCache = new Map<string, string>(); // jobId → videoDataUrl
const LS_KEY     = 'dqef:video:v2';

function saveMeta(entries: VideoEntry[]) {
  try {
    const meta = entries.map(({ videoDataUrl: _, ...rest }) => rest);
    localStorage.setItem(LS_KEY, JSON.stringify(meta));
  } catch { /* quota exceeded — ignore */ }
}

function loadMeta(): VideoEntry[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Omit<VideoEntry, 'videoDataUrl'>[];
    return parsed.map(m => ({ ...m, videoDataUrl: videoCache.get(m.id) }));
  } catch { return []; }
}

// ─── Progress label ───────────────────────────────────────────────────────────
function progressLabel(p: number): string {
  if (p <  8) return 'Iniciando…';
  if (p < 28) return 'Processando prompt…';
  if (p < 58) return 'Gerando frames…';
  if (p < 85) return 'Renderizando…';
  return 'Finalizando…';
}

// ─── Cost formatter ───────────────────────────────────────────────────────────
function formatCost(model: ModelId, dur: Duration): string {
  const cost = MODELS[model].pricePerSec * dur;
  return `~$${cost.toFixed(2)}`;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function VideoIAPage() {
  const { user } = useAuth();

  // Controls
  const [mode,          setMode]          = useState<Mode>('text-to-video');
  const [prompt,        setPrompt]        = useState('');
  const [imagePreview,  setImagePreview]  = useState<string | null>(null);
  const [imageBase64,   setImageBase64]   = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState('image/jpeg');
  const [aspectRatio,   setAspectRatio]   = useState<AspectRatio>('16:9');
  const [duration,      setDuration]      = useState<Duration>(6);
  const [resolution,    setResolution]    = useState<Resolution>('720p');
  const [enhance,       setEnhance]       = useState(false);
  const [model,         setModel]         = useState<ModelId>('veo-3.0-generate-001');

  // Jobs (the gallery)
  const [jobs,      setJobs]      = useState<VideoEntry[]>([]);
  const [lightbox,  setLightbox]  = useState<string | null>(null); // jobId open in modal

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollingRefs  = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  // ── Persist jobs to localStorage whenever they change ─────────────────────
  useEffect(() => { saveMeta(jobs); }, [jobs]);

  // ── On mount: restore jobs + resume polling ───────────────────────────────
  useEffect(() => {
    const restored = loadMeta();
    if (restored.length > 0) setJobs(restored);

    // Resume polling for any in-progress jobs
    for (const entry of restored) {
      if (entry.status === 'processing') {
        startPolling(entry.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup all polling on unmount
  useEffect(() => {
    return () => { pollingRefs.current.forEach(clearInterval); };
  }, []);

  // ── Polling ───────────────────────────────────────────────────────────────
  const startPolling = useCallback((jobId: string) => {
    if (pollingRefs.current.has(jobId)) return; // already polling

    const interval = setInterval(async () => {
      try {
        const status = await getVideoStatus(jobId);

        if (status.status === 'expired') {
          clearInterval(interval);
          pollingRefs.current.delete(jobId);
          setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: 'expired' } : j));
          return;
        }

        setJobs(prev => prev.map(j => {
          if (j.id !== jobId) return j;
          const updated: VideoEntry = {
            ...j,
            progress: status.progress,
            status: (status.status === 'pending' ? 'processing' : status.status) as JobStatus,
          };
          if (status.enhancedPrompt) updated.prompt = status.enhancedPrompt;
          if (status.error) updated.error = status.error;
          if (status.videoDataUrl) {
            updated.videoDataUrl = status.videoDataUrl;
            videoCache.set(jobId, status.videoDataUrl); // save to module-level cache
          }
          return updated;
        }));

        if (status.status === 'done' || status.status === 'error') {
          clearInterval(interval);
          pollingRefs.current.delete(jobId);
        }
      } catch { /* retry next tick */ }
    }, 10_000);

    pollingRefs.current.set(jobId, interval);
  }, []);

  // ── Image upload ─────────────────────────────────────────────────────────
  const handleImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    setImageMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      setImageBase64(result.split(',')[1] ?? null);
    };
    reader.readAsDataURL(file);
  }, []);

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Generate ─────────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (mode === 'image-to-video' && !imageBase64) return;

    const now = Date.now();
    const tempId = `local-${now}`;

    const newEntry: VideoEntry = {
      id:             tempId,
      status:         'processing',
      progress:       0,
      prompt:         prompt.trim(),
      originalPrompt: prompt.trim(),
      aspectRatio,
      duration,
      resolution,
      model,
      createdAt:      now,
    };

    setJobs(prev => [newEntry, ...prev]);

    try {
      const { jobId } = await generateVideo({
        prompt:         prompt.trim(),
        mode,
        imageBase64:    imageBase64  ?? undefined,
        imageMimeType,
        aspectRatio,
        duration,
        resolution,
        model,
        enhancedPrompt: enhance,
        user_id:        user?.id,
      });

      // Replace tempId with real jobId
      setJobs(prev => prev.map(j => j.id === tempId ? { ...j, id: jobId } : j));
      startPolling(jobId);

    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : 'Erro ao iniciar geração';
      setJobs(prev => prev.map(j => j.id === tempId ? { ...j, status: 'error', error: errMsg } : j));
    }
  };

  const handleDownload = (entry: VideoEntry) => {
    if (!entry.videoDataUrl) return;
    const a = document.createElement('a');
    a.href = entry.videoDataUrl;
    a.download = `dqef-video-${entry.id.slice(0, 8)}.mp4`;
    a.click();
  };

  const removeJob = (id: string) => {
    if (pollingRefs.current.has(id)) {
      clearInterval(pollingRefs.current.get(id)!);
      pollingRefs.current.delete(id);
    }
    setJobs(prev => prev.filter(j => j.id !== id));
    if (lightbox === id) setLightbox(null);
  };

  const canGenerate = prompt.trim().length > 0 && (mode === 'text-to-video' || imageBase64 != null);
  const activeGenerating = jobs.some(j => j.status === 'processing');
  const lightboxEntry = lightbox ? jobs.find(j => j.id === lightbox) : null;

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ══════════════════════════════════════════════════════════════════
          LEFT PANEL — Controls
      ═══════════════════════════════════════════════════════════════════ */}
      <Box
        sx={{
          width: 360, flexShrink: 0, bgcolor: '#1E1F22',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}
      >
        {/* Header */}
        <Box sx={{ px: 2.5, pt: 2.5, pb: 2, borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <VideoLibraryIcon sx={{ color: 'primary.main', fontSize: 20 }} />
            <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1rem', letterSpacing: '0.05em' }}>
              VÍDEO IA
            </Typography>
            <Chip label="Alpha" size="small" sx={{ height: 17, fontSize: '0.6rem', fontWeight: 700, ml: 0.5, bgcolor: alpha('#E8603C', 0.12), color: 'primary.main', border: '1px solid', borderColor: alpha('#E8603C', 0.3) }} />
          </Box>
          <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
            Vídeos cinematográficos com Veo · Vertex AI
          </Typography>
        </Box>

        {/* Scrollable controls */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 2.5, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>

          {/* ── Mode tabs ─────────────────────────────────────────────── */}
          <Box sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 2, p: 0.5 }}>
            <Tabs value={mode} onChange={(_, v) => { setMode(v); clearImage(); }} variant="fullWidth"
              sx={{
                minHeight: 36,
                '& .MuiTabs-indicator': { display: 'none' },
                '& .MuiTab-root': { minHeight: 36, fontSize: '0.73rem', fontWeight: 600, textTransform: 'none', borderRadius: 1.5, color: 'text.secondary', transition: 'all 150ms', '&.Mui-selected': { bgcolor: '#2D2E30', color: 'primary.main', boxShadow: '0 1px 4px rgba(0,0,0,0.35)' } },
              }}
            >
              <Tab value="text-to-video"  label="Texto → Vídeo" />
              <Tab value="image-to-video" label="Imagem → Vídeo" />
            </Tabs>
          </Box>

          {/* ── Image upload ───────────────────────────────────────────── */}
          {mode === 'image-to-video' && (
            <Box>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 1.25 }}>
                Imagem Inicial
              </Typography>
              {imagePreview ? (
                <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', aspectRatio: '4/3', bgcolor: '#000' }}>
                  <Box component="img" src={imagePreview} alt="preview" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  <IconButton onClick={clearImage} size="small" sx={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, bgcolor: 'rgba(0,0,0,0.75)', color: 'error.light', '&:hover': { bgcolor: alpha('#EA4335', 0.3) } }}>
                    <DeleteIcon sx={{ fontSize: 13 }} />
                  </IconButton>
                </Box>
              ) : (
                <Box onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleImageFile(f); }} onClick={() => fileInputRef.current?.click()}
                  sx={{ border: '2px dashed rgba(255,255,255,0.13)', borderRadius: 2, p: 3, textAlign: 'center', cursor: 'pointer', transition: 'all 200ms', '&:hover': { borderColor: 'primary.main', bgcolor: alpha('#E8603C', 0.05) } }}
                >
                  <CloudUploadIcon sx={{ fontSize: 30, color: 'text.disabled', mb: 1 }} />
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.4 }}>
                    Arraste ou <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>clique para selecionar</Box>
                  </Typography>
                  <Typography sx={{ fontSize: '0.68rem', color: 'text.disabled', mt: 0.5 }}>JPG · PNG · WebP · máx 20 MB</Typography>
                </Box>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageFile(f); }} />
            </Box>
          )}

          {/* ── Prompt ───────────────────────────────────────────────────── */}
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Prompt</Typography>
              <Typography sx={{ fontSize: '0.68rem', color: prompt.length > 420 ? 'warning.main' : 'text.disabled' }}>{prompt.length}/500</Typography>
            </Box>
            <TextField multiline rows={mode === 'image-to-video' ? 3 : 4} fullWidth value={prompt}
              onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
              placeholder={mode === 'text-to-video' ? 'Ex: "Empresário confiante caminhando pela praia ao pôr do sol, câmera lenta, cinematográfico, luz dourada"' : 'Ex: "Câmera aproxima lentamente, luz dourada pulsa, movimento suave e orgânico"'}
              sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.855rem', lineHeight: 1.65, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 } }}
            />
          </Box>

          {/* ── Enhance prompt ───────────────────────────────────────────── */}
          <Box onClick={() => setEnhance(p => !p)}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5, borderRadius: 2, cursor: 'pointer', border: '1px solid', transition: 'all 180ms', borderColor: enhance ? alpha('#E8603C', 0.45) : 'rgba(255,255,255,0.08)', bgcolor: enhance ? alpha('#E8603C', 0.07) : 'transparent', '&:hover': { borderColor: enhance ? alpha('#E8603C', 0.65) : 'rgba(255,255,255,0.18)' } }}
          >
            <AutoFixHighIcon sx={{ fontSize: 18, color: enhance ? 'primary.main' : 'text.disabled', flexShrink: 0 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: enhance ? 'primary.main' : 'text.primary', lineHeight: 1.25 }}>Melhorar Prompt</Typography>
              <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', lineHeight: 1.3 }}>IA expande e enriquece com Claude</Typography>
            </Box>
            <Switch size="small" checked={enhance} onChange={(e) => { e.stopPropagation(); setEnhance(e.target.checked); }} color="primary" onClick={(e) => e.stopPropagation()} />
          </Box>

          {/* ── Divider ───────────────────────────────────────────────────── */}
          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.07)', mx: -2.5 }} />

          {/* ── Model selector ────────────────────────────────────────────── */}
          <Box>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 1.25 }}>
              Modelo
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {(Object.entries(MODELS) as [ModelId, typeof MODELS[ModelId]][]).map(([id, meta]) => {
                const selected = model === id;
                const cost = formatCost(id, duration);
                return (
                  <Box key={id} onClick={() => setModel(id)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1.25, p: '10px 14px',
                      borderRadius: 2, cursor: 'pointer', border: '1px solid',
                      transition: 'all 160ms',
                      borderColor: selected ? alpha('#E8603C', 0.5) : 'rgba(255,255,255,0.08)',
                      bgcolor:     selected ? alpha('#E8603C', 0.08) : 'rgba(255,255,255,0.02)',
                      '&:hover':   { borderColor: selected ? alpha('#E8603C', 0.7) : 'rgba(255,255,255,0.18)', bgcolor: selected ? alpha('#E8603C', 0.1) : 'rgba(255,255,255,0.04)' },
                    }}
                  >
                    {/* Radio dot */}
                    <Box sx={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid', flexShrink: 0, borderColor: selected ? 'primary.main' : 'rgba(255,255,255,0.2)', bgcolor: selected ? 'primary.main' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 150ms' }}>
                      {selected && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#fff' }} />}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.2 }}>
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: selected ? 'primary.main' : 'text.primary', lineHeight: 1 }}>
                          {meta.label}
                        </Typography>
                        {meta.tagLabel && (
                          <Chip label={meta.tagLabel} size="small" sx={{ height: 15, fontSize: '0.55rem', fontWeight: 800, bgcolor: alpha(meta.tagColor, 0.15), color: meta.tagColor, px: 0.25 }} />
                        )}
                      </Box>
                      <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', lineHeight: 1.2 }}>{meta.desc}</Typography>
                    </Box>
                    {/* Cost for selected duration */}
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: selected ? 'primary.main' : 'text.secondary', lineHeight: 1 }}>
                        {cost}
                      </Typography>
                      <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', lineHeight: 1.2 }}>
                        /{duration}s
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
            <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', mt: 1, lineHeight: 1.4 }}>
              * Valores aproximados · verifique billing do GCP
            </Typography>
          </Box>

          {/* ── Divider ───────────────────────────────────────────────────── */}
          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.07)', mx: -2.5 }} />

          {/* ── Duration ─────────────────────────────────────────────────── */}
          <Box>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 1.25 }}>Duração</Typography>
            <ToggleButtonGroup value={duration} exclusive onChange={(_, v) => v !== null && setDuration(v)} sx={{ width: '100%' }}>
              {([4, 6, 8] as Duration[]).map((d) => (
                <ToggleButton key={d} value={d} sx={{ flex: 1, py: 0.875, fontSize: '0.8125rem', fontWeight: 700, border: '1px solid rgba(255,255,255,0.1) !important', color: 'text.secondary', transition: 'all 150ms', '&.Mui-selected': { bgcolor: alpha('#E8603C', 0.15), color: 'primary.main', borderColor: `${alpha('#E8603C', 0.4)} !important` } }}>
                  {d}s
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {/* ── Format + Resolution ──────────────────────────────────────── */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 1.25 }}>Formato</Typography>
              <ToggleButtonGroup value={aspectRatio} exclusive onChange={(_, v) => v !== null && setAspectRatio(v)} sx={{ width: '100%' }}>
                {([['16:9', <DesktopWindowsIcon key="d" sx={{ fontSize: 14 }} />], ['9:16', <SmartphoneIcon key="s" sx={{ fontSize: 14 }} />]] as [AspectRatio, React.ReactNode][]).map(([val, icon]) => (
                  <ToggleButton key={val} value={val} sx={{ flex: 1, py: 0.875, gap: 0.5, border: '1px solid rgba(255,255,255,0.1) !important', color: 'text.secondary', fontSize: '0.72rem', fontWeight: 700, transition: 'all 150ms', '&.Mui-selected': { bgcolor: alpha('#E8603C', 0.15), color: 'primary.main', borderColor: `${alpha('#E8603C', 0.4)} !important` } }}>
                    {icon}{val}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.07em', mb: 1.25 }}>Resolução</Typography>
              <ToggleButtonGroup value={resolution} exclusive onChange={(_, v) => v !== null && setResolution(v)} sx={{ width: '100%' }}>
                {(['720p', '1080p'] as Resolution[]).map((r) => (
                  <ToggleButton key={r} value={r} sx={{ flex: 1, py: 0.875, fontSize: '0.72rem', fontWeight: 700, border: '1px solid rgba(255,255,255,0.1) !important', color: 'text.secondary', transition: 'all 150ms', '&.Mui-selected': { bgcolor: alpha('#E8603C', 0.15), color: 'primary.main', borderColor: `${alpha('#E8603C', 0.4)} !important` } }}>
                    {r}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Box>

          {/* Cost preview */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5 }}>
            <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>Custo estimado desta geração</Typography>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 800, color: 'primary.main' }}>
              {formatCost(model, duration)}
            </Typography>
          </Box>

        </Box>{/* end scroll */}

        {/* Generate button */}
        <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
          <Button variant="contained" fullWidth size="large" disabled={!canGenerate} onClick={handleGenerate}
            sx={{
              py: 1.5, fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '0.875rem', letterSpacing: '0.07em', borderRadius: 2,
              background: canGenerate ? 'linear-gradient(135deg, #E8603C 0%, #FF8158 100%)' : undefined,
              boxShadow: canGenerate ? '0 4px 20px rgba(232,96,60,0.35)' : 'none',
              '&:not(:disabled):hover': { background: 'linear-gradient(135deg, #C94E2E 0%, #E8603C 100%)', boxShadow: '0 6px 28px rgba(232,96,60,0.55)' },
              transition: 'all 250ms',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {activeGenerating && <CircularProgress size={14} sx={{ color: 'inherit' }} />}
              <AddIcon sx={{ fontSize: 18 }} />
              GERAR VÍDEO
            </Box>
          </Button>
          {activeGenerating && (
            <Typography sx={{ fontSize: '0.68rem', color: 'text.disabled', textAlign: 'center', mt: 1 }}>
              Você pode gerar vários ao mesmo tempo
            </Typography>
          )}
        </Box>
      </Box>

      {/* ══════════════════════════════════════════════════════════════════
          RIGHT PANEL — Grid of all generations
      ═══════════════════════════════════════════════════════════════════ */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#202124' }}>

        {/* Grid header */}
        {jobs.length > 0 && (
          <Box sx={{ px: 3, pt: 2.5, pb: 1.5, borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Criações · {jobs.length}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {jobs.filter(j => j.status === 'processing').length > 0 && (
                <Chip
                  icon={<CircularProgress size={10} sx={{ color: 'primary.main !important' }} />}
                  label={`${jobs.filter(j => j.status === 'processing').length} gerando`}
                  size="small"
                  sx={{ height: 22, fontSize: '0.7rem', bgcolor: alpha('#E8603C', 0.1), color: 'primary.main', border: '1px solid', borderColor: alpha('#E8603C', 0.25) }}
                />
              )}
            </Box>
          </Box>
        )}

        {/* Grid scroll area */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: 3, scrollbarWidth: 'thin', '&::-webkit-scrollbar': { width: 6 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 3 } }}>

          {/* ── Empty state ──────────────────────────────────────────────── */}
          {jobs.length === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 400, textAlign: 'center' }}>
              <Box sx={{ width: 100, height: 100, borderRadius: '50%', mx: 'auto', mb: 3, bgcolor: alpha('#E8603C', 0.07), border: '2px solid', borderColor: alpha('#E8603C', 0.18), display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 3s ease-in-out infinite', '@keyframes pulse': { '0%,100%': { boxShadow: `0 0 0 0 ${alpha('#E8603C', 0.18)}` }, '50%': { boxShadow: `0 0 0 16px transparent` } } }}>
                <PlayCircleIcon sx={{ fontSize: 44, color: alpha('#E8603C', 0.4) }} />
              </Box>
              <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 800, fontSize: '1.1rem', mb: 1 }}>Suas criações aparecem aqui</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem', lineHeight: 1.65, maxWidth: 360 }}>
                Configure o modelo, escreva um prompt e clique em <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>Gerar Vídeo</Box>.
                Todas as gerações ficam salvas nesta sessão.
              </Typography>
              <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                {['Empresário ao pôr do sol', 'Produto em slow motion', 'Cidade chuvosa à noite', 'Natureza em time-lapse'].map((ex) => (
                  <Chip key={ex} label={ex} size="small" onClick={() => setPrompt(ex)}
                    sx={{ cursor: 'pointer', fontSize: '0.75rem', bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'text.secondary', transition: 'all 150ms', '&:hover': { bgcolor: alpha('#E8603C', 0.1), color: 'primary.main', borderColor: alpha('#E8603C', 0.3) } }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* ── Jobs grid ─────────────────────────────────────────────────── */}
          {jobs.length > 0 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2, alignItems: 'start' }}>
              {jobs.map((job) => (
                <VideoCard
                  key={job.id}
                  job={job}
                  onOpen={() => job.status === 'done' && setLightbox(job.id)}
                  onDownload={() => handleDownload(job)}
                  onRemove={() => removeJob(job.id)}
                />
              ))}
            </Box>
          )}

        </Box>
      </Box>

      {/* ══════════════════════════════════════════════════════════════════
          LIGHTBOX — Full video player modal
      ═══════════════════════════════════════════════════════════════════ */}
      <Modal open={!!lightbox} onClose={() => setLightbox(null)} closeAfterTransition>
        <Fade in={!!lightbox}>
          <Box sx={{
            position: 'fixed', inset: 0,
            bgcolor: 'rgba(0,0,0,0.92)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            p: { xs: 2, md: 4 },
          }}
            onClick={() => setLightbox(null)}
          >
            {lightboxEntry && (
              <Box onClick={(e) => e.stopPropagation()}
                sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, maxWidth: lightboxEntry.aspectRatio === '9:16' ? 480 : '85vw', width: '100%' }}
              >
                <Box sx={{ width: '100%', aspectRatio: lightboxEntry.aspectRatio === '9:16' ? '9/16' : '16/9', borderRadius: 3, overflow: 'hidden', bgcolor: '#000', boxShadow: '0 24px 80px rgba(0,0,0,0.8)' }}>
                  <video key={lightboxEntry.id} src={lightboxEntry.videoDataUrl} controls autoPlay loop playsInline style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                </Box>
                <Box sx={{ width: '100%', display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.primary', fontWeight: 500, lineHeight: 1.5, mb: 0.75 }}>{lightboxEntry.prompt}</Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                      {[MODELS[lightboxEntry.model].label, lightboxEntry.aspectRatio, `${lightboxEntry.duration}s`, lightboxEntry.resolution].map((t, i) => (
                        <Chip key={t} label={t} size="small" sx={{ height: 20, fontSize: '0.68rem', bgcolor: i === 0 ? alpha('#E8603C', 0.12) : 'rgba(255,255,255,0.06)', color: i === 0 ? 'primary.main' : 'text.secondary' }} />
                      ))}
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                    <Button startIcon={<DownloadIcon />} variant="outlined" size="small" onClick={() => handleDownload(lightboxEntry)}>Baixar</Button>
                    <IconButton size="small" onClick={() => setLightbox(null)} sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'text.secondary', '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' } }}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}

// ─── Video Card ───────────────────────────────────────────────────────────────
function VideoCard({ job, onOpen, onDownload, onRemove }: {
  job: VideoEntry;
  onOpen: () => void;
  onDownload: () => void;
  onRemove: () => void;
}) {
  const isVertical = job.aspectRatio === '9:16';
  const modelMeta  = MODELS[job.model];

  return (
    <Box
      sx={{
        borderRadius: 2.5, overflow: 'hidden', bgcolor: '#2D2E30',
        border: '1px solid rgba(255,255,255,0.07)',
        transition: 'all 200ms',
        cursor: job.status === 'done' ? 'pointer' : 'default',
        '&:hover': job.status === 'done' ? {
          borderColor: alpha('#E8603C', 0.5),
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px ${alpha('#E8603C', 0.25)}`,
        } : {},
      }}
      onClick={onOpen}
    >
      {/* Thumbnail / state area — uniform height, aspect ratio via natural card sizing */}
      <Box sx={{ aspectRatio: isVertical ? '9/16' : '16/9', position: 'relative', bgcolor: '#1A1B1D', overflow: 'hidden' }}>

        {/* Done: video thumbnail */}
        {job.status === 'done' && job.videoDataUrl && (
          <>
            <video
              src={job.videoDataUrl}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              muted playsInline
              onMouseOver={(e) => (e.currentTarget as HTMLVideoElement).play().catch(() => {})}
              onMouseOut={(e) => { const el = e.currentTarget as HTMLVideoElement; el.pause(); el.currentTime = 0; }}
            />
            {/* Play overlay */}
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(0,0,0,0)', transition: 'bgcolor 200ms', '&:hover': { bgcolor: 'rgba(0,0,0,0.35)' } }}>
              <PlayCircleIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0)', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))', transition: 'color 200ms', '.MuiBox-root:hover &': { color: 'rgba(255,255,255,0.9)' } }} />
            </Box>
          </>
        )}

        {/* Processing: animated gradient */}
        {job.status === 'processing' && (
          <>
            <Box sx={{ position: 'absolute', inset: 0, background: `linear-gradient(120deg, transparent 30%, ${alpha('#E8603C', 0.2)} 50%, transparent 70%)`, backgroundSize: '200% 100%', animation: 'sweep 2.2s ease-in-out infinite', '@keyframes sweep': { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } } }} />
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
              <CircularProgress size={32} sx={{ color: 'primary.main' }} thickness={3} />
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'primary.main', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {progressLabel(job.progress)}
              </Typography>
            </Box>
            {/* Progress bar at bottom */}
            <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
              <LinearProgress variant="determinate" value={job.progress} sx={{ height: 3, bgcolor: 'rgba(255,255,255,0.08)', '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg,#E8603C,#FF8158)' } }} />
            </Box>
          </>
        )}

        {/* Error */}
        {job.status === 'error' && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, p: 2 }}>
            <ErrorOutlineIcon sx={{ fontSize: 32, color: 'error.main' }} />
            <Typography sx={{ fontSize: '0.72rem', color: 'error.light', textAlign: 'center', lineHeight: 1.4 }}>
              {job.error ?? 'Erro na geração'}
            </Typography>
          </Box>
        )}

        {/* Expired */}
        {job.status === 'expired' && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <ReplayIcon sx={{ fontSize: 28, color: 'text.disabled' }} />
            <Typography sx={{ fontSize: '0.72rem', color: 'text.disabled' }}>Expirado</Typography>
          </Box>
        )}

        {/* Remove button — top right */}
        <Tooltip title="Remover">
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            sx={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, bgcolor: 'rgba(0,0,0,0.7)', color: 'rgba(255,255,255,0.5)', opacity: 0, transition: 'opacity 150ms', '.MuiBox-root:hover &': { opacity: 1 }, '&:hover': { bgcolor: alpha('#EA4335', 0.3), color: 'error.light' } }}
          >
            <CloseIcon sx={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Card footer */}
      <Box sx={{ p: 1.5 }}>
        <Typography sx={{ fontSize: '0.78rem', color: 'text.primary', fontWeight: 500, lineHeight: 1.4, mb: 0.75, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {job.prompt}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5 }}>
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            <Chip label={modelMeta.label} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: alpha('#E8603C', 0.1), color: 'primary.main' }} />
            <Chip label={`${job.duration}s`} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: 'rgba(255,255,255,0.05)', color: 'text.secondary' }} />
            <Chip label={job.aspectRatio} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: 'rgba(255,255,255,0.05)', color: 'text.secondary' }} />
          </Box>
          {job.status === 'done' && (
            <Tooltip title="Baixar MP4">
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDownload(); }} sx={{ width: 24, height: 24, color: 'text.disabled', flexShrink: 0, '&:hover': { color: 'primary.main', bgcolor: alpha('#E8603C', 0.1) } }}>
                <DownloadIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          )}
          {job.status === 'processing' && (
            <Typography sx={{ fontSize: '0.68rem', color: 'primary.main', fontWeight: 700, flexShrink: 0 }}>
              {job.progress}%
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
