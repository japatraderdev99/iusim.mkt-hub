'use client';
import { useState, useCallback } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, TextField, Chip,
  Stack, Tabs, Tab, CircularProgress, Alert, IconButton, Tooltip,
  Select, MenuItem, FormControl, InputLabel, Collapse, alpha,
  Skeleton, Snackbar, LinearProgress, Divider,
} from '@mui/material';
import AutoAwesomeIcon    from '@mui/icons-material/AutoAwesome';
import RefreshIcon        from '@mui/icons-material/Refresh';
import ContentCopyIcon    from '@mui/icons-material/ContentCopy';
import ImageIcon          from '@mui/icons-material/Image';
import ExpandMoreIcon     from '@mui/icons-material/ExpandMore';
import ExpandLessIcon     from '@mui/icons-material/ExpandLess';
import FlashOnIcon        from '@mui/icons-material/FlashOn';
import DownloadIcon       from '@mui/icons-material/Download';
import BookIcon           from '@mui/icons-material/Book';
import ViewCarouselIcon   from '@mui/icons-material/ViewCarousel';
import CheckCircleIcon    from '@mui/icons-material/CheckCircle';
import { generateCarouselVisual, generateNarrativeCarousel, generateSlideImage } from '@/lib/api';
import type { CarouselOutput, SlideOutput, NarrativeCarouselOutput, NarrativeSlide } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

// ── Slide visual preview ────────────────────────────────────────────────────
function SlidePreview({ slide, imageUrl }: { slide: SlideOutput; imageUrl?: string | null }) {
  const isNumber = slide.layout === 'number-dominant';
  const isCta    = slide.layout === 'cta-clean';

  return (
    <Box
      sx={{
        aspectRatio:    '1 / 1',
        borderRadius:   2,
        overflow:       'hidden',
        position:       'relative',
        bgcolor:        '#E8603C',
        display:        'flex',
        flexDirection:  'column',
        p:              2.5,
        cursor:         'default',
        userSelect:     'none',
      }}
    >
      {/* Background image */}
      {imageUrl && (
        <Box
          component="img"
          src={imageUrl}
          alt=""
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }}
        />
      )}

      {/* Slide number */}
      <Box sx={{ position: 'absolute', top: 10, left: 12, zIndex: 2 }}>
        <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)', fontFamily: '"Montserrat",sans-serif', letterSpacing: '0.1em' }}>
          {slide.number < 10 ? `0${slide.number}` : slide.number}
        </Typography>
      </Box>

      {/* Watermark */}
      <Box sx={{ position: 'absolute', bottom: 10, right: 12, zIndex: 2 }}>
        <Typography sx={{ fontSize: '0.55rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', fontFamily: '"Montserrat",sans-serif', letterSpacing: '0.15em' }}>
          DQEF
        </Typography>
      </Box>

      {/* Content */}
      <Box
        sx={{
          position:       'relative',
          zIndex:         1,
          flex:           1,
          display:        'flex',
          flexDirection:  'column',
          justifyContent: isCta ? 'center' : isNumber ? 'center' : 'flex-end',
          alignItems:     isCta || isNumber ? 'center' : 'flex-start',
          textAlign:      isCta || isNumber ? 'center' : 'left',
        }}
      >
        {isNumber ? (
          <>
            <Typography
              sx={{
                fontFamily: '"Montserrat",sans-serif', fontWeight: 900,
                fontSize: '3rem', color: '#fff', lineHeight: 0.9, mb: 0.5,
              }}
            >
              {slide.headline.match(/\d[\d.,]*/)?.[0] || slide.headline.split(' ')[0]}
            </Typography>
            <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '0.65rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {slide.headline.replace(/\d[\d.,]*/g, '').trim()}
            </Typography>
          </>
        ) : (
          <>
            <Typography
              sx={{
                fontFamily:    '"Montserrat",sans-serif',
                fontWeight:    900,
                fontSize:      isCta ? '0.75rem' : '0.82rem',
                color:         '#fff',
                textTransform: 'uppercase',
                lineHeight:    1.15,
                letterSpacing: '0.02em',
                mb:            slide.subtext ? 1 : 0,
              }}
            >
              {slide.headline}
            </Typography>
            {slide.subtext && (
              <Typography sx={{ fontFamily: '"Inter",sans-serif', fontSize: '0.6rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.4 }}>
                {slide.subtext}
              </Typography>
            )}
            {isCta && (
              <Box sx={{ mt: 1.5, px: 2, py: 0.75, borderRadius: 100, border: '1.5px solid rgba(255,255,255,0.7)' }}>
                <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '0.6rem', color: '#fff', letterSpacing: '0.05em' }}>
                  pronto. resolvido.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}

// ── Narrative slide preview ─────────────────────────────────────────────────
function NarrativeSlidePreview({ slide, imageUrl }: { slide: NarrativeSlide; imageUrl?: string | null }) {
  const isCta    = slide.layout === 'cta';
  const isQuote  = slide.layout === 'quote';
  const isDark   = true;

  return (
    <Box
      sx={{
        aspectRatio: '1 / 1',
        borderRadius: 2,
        overflow: 'hidden',
        position: 'relative',
        bgcolor: isDark ? '#1A1A1A' : '#2D2E30',
        display: 'flex',
        flexDirection: 'column',
        p: 2.5,
        borderLeft: isCta ? '4px solid #E8603C' : undefined,
      }}
    >
      {imageUrl && (
        <Box
          component="img" src={imageUrl} alt=""
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }}
        />
      )}
      <Box sx={{ position: 'absolute', bottom: 10, right: 12 }}>
        <Typography sx={{ fontSize: '0.55rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', fontFamily: '"Montserrat",sans-serif', letterSpacing: '0.15em' }}>DQEF</Typography>
      </Box>
      <Box sx={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: isQuote || isCta ? 'center' : 'flex-end' }}>
        {isQuote && <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontSize: '1.25rem', color: '#E8603C', lineHeight: 1, mb: 1 }}>"</Typography>}
        <Typography
          sx={{
            fontFamily: '"Montserrat",sans-serif', fontWeight: 800, textTransform: 'uppercase',
            fontSize: '0.8rem', color: '#fff', lineHeight: 1.2, letterSpacing: '0.02em', mb: 1,
          }}
        >
          {slide.headline}
        </Typography>
        {slide.bodyText && (
          <Typography sx={{ fontFamily: '"Inter",sans-serif', fontSize: '0.58rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
            {slide.bodyText.replace(/\*\*/g, '').substring(0, 120)}
            {slide.bodyText.length > 120 ? '…' : ''}
          </Typography>
        )}
        {slide.sourceLabel && (
          <Typography sx={{ fontSize: '0.55rem', color: '#E8603C', fontWeight: 600, mt: 0.5 }}>{slide.sourceLabel}</Typography>
        )}
        {isCta && (
          <Box sx={{ mt: 1.5, display: 'inline-flex', alignSelf: 'flex-start', px: 2, py: 0.75, borderRadius: 100, bgcolor: '#E8603C' }}>
            <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '0.6rem', color: '#fff' }}>pronto. resolvido.</Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── Angle selector chips ────────────────────────────────────────────────────
const ANGLES = [
  { id: '',        label: 'Auto', emoji: '✨' },
  { id: 'URGÊNCIA', label: 'Urgência', emoji: '⏰' },
  { id: 'DINHEIRO', label: 'Dinheiro', emoji: '💰' },
  { id: 'ORGULHO',  label: 'Orgulho',  emoji: '🏆' },
  { id: 'RAIVA',    label: 'Raiva',    emoji: '🔥' },
  { id: 'ALÍVIO',   label: 'Alívio',   emoji: '😮‍💨' },
];

export default function CarrosseiPage() {
  const { user } = useAuth();
  const [tab,           setTab]           = useState(0);
  const [context,       setContext]       = useState('');
  const [angle,         setAngle]         = useState('');
  const [persona,       setPersona]       = useState('');
  const [topic,         setTopic]         = useState('');
  const [audienceAngle, setAudienceAngle] = useState('');
  const [numSlides,     setNumSlides]     = useState(8);
  const [showAdvanced,  setShowAdvanced]  = useState(false);

  const [carousel,   setCarousel]   = useState<CarouselOutput | null>(null);
  const [narrative,  setNarrative]  = useState<NarrativeCarouselOutput | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error,      setError]      = useState('');
  const [snack,      setSnack]      = useState('');

  const [imageMap, setImageMap] = useState<Record<number, string | null>>({});
  const [loadingImg, setLoadingImg] = useState<Record<number, boolean>>({});

  const reset = () => {
    setCarousel(null);
    setNarrative(null);
    setError('');
    setImageMap({});
    setLoadingImg({});
  };

  const generateDirect = async () => {
    setGenerating(true);
    setError('');
    try {
      const { carousel: c } = await generateCarouselVisual({
        context, angle, persona, user_id: user?.id,
      });
      setCarousel(c);
      setNarrative(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao gerar carrossel');
    } finally {
      setGenerating(false);
    }
  };

  const generateNarr = async () => {
    setGenerating(true);
    setError('');
    try {
      const { carousel: c } = await generateNarrativeCarousel({
        topic, audience_angle: audienceAngle, num_slides: numSlides, user_id: user?.id,
      });
      setNarrative(c);
      setCarousel(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao gerar carrossel narrativo');
    } finally {
      setGenerating(false);
    }
  };

  const genImage = async (slideNum: number, prompt: string) => {
    setLoadingImg(p => ({ ...p, [slideNum]: true }));
    try {
      const result = await generateSlideImage({ imagePrompt: prompt, user_id: user?.id });
      const url = result.imageDataUrl || result.imageUrl;
      setImageMap(p => ({ ...p, [slideNum]: url }));
    } catch {
      // silently fail
    } finally {
      setLoadingImg(p => ({ ...p, [slideNum]: false }));
    }
  };

  const copyCaption = (caption: string) => {
    navigator.clipboard.writeText(caption);
    setSnack('Caption copiada!');
  };

  const activeSlides = carousel?.slides || narrative?.slides || [];
  const activeTitle  = carousel?.title || narrative?.title || '';
  const activeCaption = carousel?.caption || narrative?.caption || '';

  return (
    <Box sx={{ height: 'calc(100vh - 60px)', display: 'flex', overflow: 'hidden' }}>

      {/* ── Left Panel ─────────────────────────────────────────────── */}
      <Box
        sx={{
          width:       340,
          flexShrink:  0,
          borderRight: '1px solid rgba(255,255,255,0.08)',
          display:     'flex',
          flexDirection:'column',
          overflowY:   'auto',
          bgcolor:     '#1E1F22',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {/* Mode tabs */}
        <Box sx={{ borderBottom: '1px solid rgba(255,255,255,0.08)', px: 2, pt: 2 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); reset(); }}
            sx={{ minHeight: 40 }}
          >
            <Tab
              icon={<ViewCarouselIcon sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label="5 Slides"
              sx={{ minHeight: 40, fontSize: '0.8rem', gap: 0.5 }}
            />
            <Tab
              icon={<BookIcon sx={{ fontSize: 16 }} />}
              iconPosition="start"
              label="Narrativo"
              sx={{ minHeight: 40, fontSize: '0.8rem', gap: 0.5 }}
            />
          </Tabs>
        </Box>

        <Box sx={{ p: 2.5, flex: 1 }}>
          {tab === 0 ? (
            // ── Direct form ──────────────────────────────────────────
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="overline" sx={{ mb: 1, display: 'block' }}>Ângulo Emocional</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {ANGLES.map((a) => (
                    <Chip
                      key={a.id}
                      label={`${a.emoji} ${a.label}`}
                      size="small"
                      onClick={() => setAngle(a.id)}
                      sx={{
                        cursor:  'pointer',
                        bgcolor: angle === a.id ? alpha('#E8603C', 0.18) : 'rgba(255,255,255,0.05)',
                        color:   angle === a.id ? '#E8603C' : 'text.secondary',
                        border:  `1px solid ${angle === a.id ? alpha('#E8603C', 0.4) : 'rgba(255,255,255,0.10)'}`,
                        fontWeight: angle === a.id ? 700 : 500,
                        '&:hover': { bgcolor: alpha('#E8603C', 0.10) },
                      }}
                    />
                  ))}
                </Box>
              </Box>

              <TextField
                label="Contexto / Briefing"
                multiline
                rows={4}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Ex: consultor financeiro sem presença digital, perda de clientes para concorrentes online..."
                fullWidth
                helperText="Deixe em branco para modo autônomo"
              />

              <Box>
                <Button
                  startIcon={<ExpandMoreIcon />}
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  sx={{ color: 'text.secondary', p: 0, fontSize: '0.75rem', textTransform: 'none' }}
                >
                  {showAdvanced ? 'Menos opções' : 'Mais opções'}
                  {showAdvanced ? <ExpandLessIcon sx={{ fontSize: 14, ml: 0.5 }} /> : null}
                </Button>
                <Collapse in={showAdvanced}>
                  <Stack spacing={2} sx={{ mt: 1.5 }}>
                    <TextField
                      label="Persona-alvo"
                      value={persona}
                      onChange={(e) => setPersona(e.target.value)}
                      placeholder="Ex: consultor 35-50 anos"
                      fullWidth
                      size="small"
                    />
                    <FormControl fullWidth size="small">
                      <InputLabel>Canal</InputLabel>
                      <Select defaultValue="Instagram Feed" label="Canal">
                        <MenuItem value="Instagram Feed">Instagram Feed</MenuItem>
                        <MenuItem value="Instagram Stories">Instagram Stories</MenuItem>
                        <MenuItem value="LinkedIn">LinkedIn</MenuItem>
                        <MenuItem value="TikTok">TikTok</MenuItem>
                      </Select>
                    </FormControl>
                  </Stack>
                </Collapse>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={generateDirect}
                disabled={generating}
                startIcon={generating ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <AutoAwesomeIcon />}
                sx={{
                  fontFamily: '"Montserrat",sans-serif', fontWeight: 800,
                  letterSpacing: '0.05em',
                  boxShadow: (t) => `0 4px 16px ${alpha(t.palette.primary.main, 0.4)}`,
                }}
              >
                {generating ? 'GERANDO…' : context ? 'GERAR CARROSSEL' : 'MODO AUTÔNOMO ✨'}
              </Button>
            </Stack>
          ) : (
            // ── Narrative form ───────────────────────────────────────
            <Stack spacing={2.5}>
              <TextField
                label="Tema Principal"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: como precificar seu trabalho como freelancer"
                fullWidth
                multiline
                rows={2}
                helperText="Deixe em branco para modo autônomo"
              />
              <TextField
                label="Ângulo / Dor da Audiência"
                value={audienceAngle}
                onChange={(e) => setAudienceAngle(e.target.value)}
                placeholder="Ex: medo de cobrar caro, perda de clientes"
                fullWidth
              />
              <Box>
                <Typography variant="overline" sx={{ mb: 1, display: 'block' }}>
                  Número de Slides: {numSlides}
                </Typography>
                <Stack direction="row" spacing={1}>
                  {[7, 8, 9, 10].map((n) => (
                    <Chip
                      key={n}
                      label={n}
                      size="small"
                      onClick={() => setNumSlides(n)}
                      sx={{
                        cursor: 'pointer',
                        bgcolor: numSlides === n ? alpha('#E8603C', 0.18) : 'rgba(255,255,255,0.05)',
                        color:   numSlides === n ? '#E8603C' : 'text.secondary',
                        border:  `1px solid ${numSlides === n ? alpha('#E8603C', 0.4) : 'rgba(255,255,255,0.10)'}`,
                        fontWeight: numSlides === n ? 700 : 500,
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={generateNarr}
                disabled={generating}
                startIcon={generating ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <AutoAwesomeIcon />}
                sx={{
                  fontFamily: '"Montserrat",sans-serif', fontWeight: 800,
                  letterSpacing: '0.05em',
                  boxShadow: (t) => `0 4px 16px ${alpha(t.palette.primary.main, 0.4)}`,
                }}
              >
                {generating ? 'GERANDO…' : 'GERAR NARRATIVA'}
              </Button>
            </Stack>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>
          )}

          {/* Caption section */}
          {activeCaption && (
            <Box sx={{ mt: 3 }}>
              <Divider sx={{ mb: 2 }} />
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                <Typography variant="overline">Caption Instagram</Typography>
                <Tooltip title="Copiar caption">
                  <IconButton size="small" onClick={() => copyCaption(activeCaption)}>
                    <ContentCopyIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6, display: 'block', whiteSpace: 'pre-wrap' }}>
                {activeCaption.substring(0, 300)}{activeCaption.length > 300 ? '…' : ''}
              </Typography>
            </Box>
          )}

          {/* Controls when carousel exists */}
          {(carousel || narrative) && (
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={reset}
                fullWidth
                size="small"
              >
                Novo Carrossel
              </Button>
            </Stack>
          )}
        </Box>
      </Box>

      {/* ── Right: Preview ─────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 3, scrollbarWidth: 'thin' }}>

        {/* Empty state */}
        {!generating && !carousel && !narrative && (
          <Box
            sx={{
              height:         '100%',
              display:        'flex',
              flexDirection:  'column',
              alignItems:     'center',
              justifyContent: 'center',
              textAlign:      'center',
              gap:            2,
            }}
          >
            <Box
              sx={{
                width:          96,
                height:         96,
                borderRadius:   4,
                bgcolor:        alpha('#E8603C', 0.12),
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                border:         `2px dashed ${alpha('#E8603C', 0.3)}`,
              }}
            >
              <ViewCarouselIcon sx={{ fontSize: 40, color: alpha('#E8603C', 0.5) }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, mb: 0.5 }}>
                Carrosséis IA
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 340 }}>
                Configure o briefing no painel à esquerda ou clique em <strong>Modo Autônomo</strong> para a IA decidir o melhor conteúdo.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip label="Claude Sonnet 4.6" size="small" sx={{ bgcolor: alpha('#E8603C', 0.12), color: '#E8603C' }} />
              <Chip label="Vertex AI Imagen 4" size="small" sx={{ bgcolor: alpha('#00A7B5', 0.12), color: '#00A7B5' }} />
            </Stack>
          </Box>
        )}

        {/* Loading skeleton */}
        {generating && (
          <Box>
            <Box sx={{ mb: 3 }}>
              <Skeleton variant="text" width="60%" height={32} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="40%" height={20} />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Box key={i} sx={{ width: 200, flexShrink: 0 }}>
                  <Skeleton variant="rectangular" sx={{ aspectRatio: '1/1', borderRadius: 2, mb: 1 }} />
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                </Box>
              ))}
            </Box>
            <Box sx={{ mt: 3 }}>
              <LinearProgress color="primary" />
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block', textAlign: 'center' }}>
                Gerando com IA… aguarde ~15s
              </Typography>
            </Box>
          </Box>
        )}

        {/* Direct carousel result */}
        {carousel && !generating && (
          <Box>
            {/* Header info */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="h5"
                sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, mb: 1 }}
              >
                {carousel.title}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.75}>
                <Chip label={`${carousel.angleEmoji} ${carousel.angle}`} size="small" color="primary" />
                <Chip label={carousel.channel}    size="small" variant="outlined" />
                <Chip label={carousel.bestTime}   size="small" variant="outlined" />
                <Chip
                  icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: '#34A853 !important' }} />}
                  label="5 slides"
                  size="small"
                  sx={{ bgcolor: alpha('#34A853', 0.12), color: '#34A853' }}
                />
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, fontStyle: 'italic' }}>
                {carousel.angleRationale}
              </Typography>
            </Box>

            {/* Slides */}
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, scrollbarWidth: 'thin' }}>
              {carousel.slides.map((slide) => (
                <Box key={slide.number} sx={{ flexShrink: 0, width: 200 }}>
                  <SlidePreview slide={slide} imageUrl={imageMap[slide.number]} />
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.62rem' }}>
                      Slide {slide.number} · {slide.type}
                    </Typography>
                    {slide.needsMedia && slide.imagePrompt && (
                      <Button
                        size="small"
                        startIcon={
                          loadingImg[slide.number]
                            ? <CircularProgress size={12} sx={{ color: 'primary.main' }} />
                            : imageMap[slide.number]
                            ? <CheckCircleIcon sx={{ fontSize: '14px !important', color: '#34A853 !important' }} />
                            : <ImageIcon sx={{ fontSize: 14 }} />
                        }
                        onClick={() => !imageMap[slide.number] && genImage(slide.number, slide.imagePrompt!)}
                        disabled={loadingImg[slide.number] || !!imageMap[slide.number]}
                        sx={{ mt: 0.5, px: 1.5, py: 0.25, fontSize: '0.7rem', color: imageMap[slide.number] ? '#34A853' : 'primary.main' }}
                      >
                        {loadingImg[slide.number] ? 'Gerando…' : imageMap[slide.number] ? 'Gerada' : 'Gerar Foto'}
                      </Button>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>

            {/* Caption + Viral logic */}
            <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                    <Typography variant="overline">Viral Logic</Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                    {carousel.viralLogic}
                  </Typography>
                </CardContent>
              </Card>
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                    <Typography variant="overline">Perfil-Alvo</Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                    {carousel.targetProfile}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        )}

        {/* Narrative carousel result */}
        {narrative && !generating && (
          <Box>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, mb: 1 }}>
                {narrative.title}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.75}>
                <Chip label={narrative.theme}         size="small" color="primary" />
                <Chip label={`${narrative.slides.length} slides`} size="small" variant="outlined" />
                <Chip label={narrative.bestTime}      size="small" variant="outlined" />
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, fontStyle: 'italic' }}>
                {narrative.narrative_arc}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, scrollbarWidth: 'thin' }}>
              {narrative.slides.map((slide) => (
                <Box key={slide.number} sx={{ flexShrink: 0, width: 200 }}>
                  <NarrativeSlidePreview slide={slide} imageUrl={imageMap[slide.number]} />
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.62rem' }}>
                      Slide {slide.number} · {slide.type}
                    </Typography>
                    {slide.imagePrompt && (
                      <Button
                        size="small"
                        startIcon={
                          loadingImg[slide.number]
                            ? <CircularProgress size={12} sx={{ color: 'primary.main' }} />
                            : imageMap[slide.number]
                            ? <CheckCircleIcon sx={{ fontSize: '14px !important', color: '#34A853 !important' }} />
                            : <ImageIcon sx={{ fontSize: 14 }} />
                        }
                        onClick={() => !imageMap[slide.number] && genImage(slide.number, slide.imagePrompt!)}
                        disabled={loadingImg[slide.number] || !!imageMap[slide.number]}
                        sx={{ mt: 0.5, px: 1.5, py: 0.25, fontSize: '0.7rem', color: imageMap[slide.number] ? '#34A853' : 'primary.main' }}
                      >
                        {loadingImg[slide.number] ? 'Gerando…' : imageMap[slide.number] ? 'Gerada' : 'Gerar Foto'}
                      </Button>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>

            <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Typography variant="overline" sx={{ mb: 1, display: 'block' }}>Conexão com Audiência</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>{narrative.target_connection}</Typography>
                </CardContent>
              </Card>
              <Card>
                <CardContent sx={{ p: '16px !important' }}>
                  <Typography variant="overline" sx={{ mb: 1, display: 'block' }}>Shareability Hook</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>{narrative.shareability_hook}</Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        )}
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2500} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
