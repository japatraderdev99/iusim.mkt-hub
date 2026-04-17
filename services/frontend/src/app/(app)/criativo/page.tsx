'use client';
import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, TextField, Stack,
  Chip, CircularProgress, Alert, Grid, alpha, Divider, Tabs, Tab,
  FormControl, InputLabel, Select, MenuItem, Snackbar,
} from '@mui/material';
import AutoAwesomeIcon  from '@mui/icons-material/AutoAwesome';
import ContentCopyIcon  from '@mui/icons-material/ContentCopy';
import ImageIcon        from '@mui/icons-material/Image';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import { callAIRouter, generateSlideImage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

const ANGLES = ['URGÊNCIA ⏰', 'DINHEIRO 💰', 'ORGULHO 🏆', 'RAIVA 🔥', 'ALÍVIO 😮‍💨'];
const FORMATS = ['Post Quadrado 1:1', 'Story 9:16', 'Carrossel 1:1', 'Banner 16:9'];

interface AdOutput {
  headline: string;
  subtext: string;
  cta: string;
  caption: string;
  hashtags: string[];
  copyRationale: string;
  imagePrompt?: string;
}

export default function CriativoPage() {
  const { user }      = useAuth();
  const [tab,         setTab]         = useState(0);
  const [briefing,    setBriefing]    = useState('');
  const [angle,       setAngle]       = useState('');
  const [format,      setFormat]      = useState('Post Quadrado 1:1');
  const [generating,  setGenerating]  = useState(false);
  const [error,       setError]       = useState('');
  const [ad,          setAd]          = useState<AdOutput | null>(null);
  const [imageUrl,    setImageUrl]    = useState<string | null>(null);
  const [genImg,      setGenImg]      = useState(false);
  const [snack,       setSnack]       = useState('');

  const generate = async () => {
    setGenerating(true);
    setError('');
    setAd(null);
    setImageUrl(null);
    try {
      const systemPrompt = `Você é o estrategista criativo DQEF. Identidade visual: #E8603C, Montserrat 900 UPPERCASE, "pronto. resolvido." no CTA.
Retorne JSON: { headline, subtext, cta, caption, hashtags: string[], copyRationale, imagePrompt (80+ palavras inglês, profissional liberal autônomo brasileiro) }`;

      const userMsg = briefing
        ? `Crie criativo para: ${briefing}. Ângulo: ${angle || 'o mais eficaz'}. Formato: ${format}.`
        : `Modo autônomo: crie criativo impactante para profissional liberal autônomo brasileiro. Ângulo: ${angle || 'o mais eficaz'}.`;

      const data = await callAIRouter({
        task_type: 'copy',
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMsg }],
        options: { temperature: 0.85, max_tokens: 2000, response_format: { type: 'json_object' } },
        user_id: user?.id,
      }) as { choices?: Array<{ message?: { content?: string } }> };

      const raw = data.choices?.[0]?.message?.content || '';
      const parsed = JSON.parse(raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim());
      setAd(parsed);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao gerar criativo');
    } finally {
      setGenerating(false);
    }
  };

  const generateImage = async () => {
    if (!ad?.imagePrompt) return;
    setGenImg(true);
    try {
      const result = await generateSlideImage({ imagePrompt: ad.imagePrompt, user_id: user?.id });
      setImageUrl(result.imageDataUrl || result.imageUrl);
    } catch { /* silent */ }
    finally { setGenImg(false); }
  };

  const copy = (text: string) => { navigator.clipboard.writeText(text); setSnack('Copiado!'); };

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>

      {/* Left Panel */}
      <Box sx={{ width: 320, flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.08)', overflowY: 'auto', bgcolor: '#1E1F22', p: 2.5, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        <Typography variant="overline" sx={{ mb: 2, display: 'block' }}>Tipo de Criativo</Typography>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5, minHeight: 36 }}>
          <Tab label="Arte Única" sx={{ minHeight: 36, fontSize: '0.8rem' }} />
          <Tab label="Batch (em breve)" disabled sx={{ minHeight: 36, fontSize: '0.8rem' }} />
        </Tabs>

        <Stack spacing={2.5}>
          <TextField
            label="Briefing"
            multiline rows={4}
            value={briefing}
            onChange={(e) => setBriefing(e.target.value)}
            placeholder="Ex: designer freelancer que quer cobrar mais, tem dificuldade de comunicar seu valor..."
            fullWidth
            helperText="Deixe vazio para modo autônomo"
          />

          <Box>
            <Typography variant="overline" sx={{ mb: 1, display: 'block' }}>Ângulo Emocional</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              <Chip label="Auto ✨" size="small" onClick={() => setAngle('')}
                sx={{ cursor: 'pointer', bgcolor: !angle ? alpha('#E8603C', 0.18) : 'rgba(255,255,255,0.05)', color: !angle ? '#E8603C' : 'text.secondary', border: `1px solid ${!angle ? alpha('#E8603C', 0.4) : 'rgba(255,255,255,0.10)'}`, fontWeight: !angle ? 700 : 500 }} />
              {ANGLES.map((a) => (
                <Chip key={a} label={a} size="small" onClick={() => setAngle(a)}
                  sx={{ cursor: 'pointer', bgcolor: angle === a ? alpha('#E8603C', 0.18) : 'rgba(255,255,255,0.05)', color: angle === a ? '#E8603C' : 'text.secondary', border: `1px solid ${angle === a ? alpha('#E8603C', 0.4) : 'rgba(255,255,255,0.10)'}`, fontWeight: angle === a ? 700 : 500 }} />
              ))}
            </Box>
          </Box>

          <FormControl fullWidth size="small">
            <InputLabel>Formato</InputLabel>
            <Select value={format} label="Formato" onChange={(e) => setFormat(e.target.value)}>
              {FORMATS.map((f) => <MenuItem key={f} value={f}>{f}</MenuItem>)}
            </Select>
          </FormControl>

          <Button
            variant="contained" fullWidth size="large"
            onClick={generate}
            disabled={generating}
            startIcon={generating ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <AutoAwesomeIcon />}
            sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 800, letterSpacing: '0.05em', boxShadow: (t) => `0 4px 16px ${alpha(t.palette.primary.main, 0.4)}` }}
          >
            {generating ? 'GERANDO…' : 'GERAR CRIATIVO'}
          </Button>
        </Stack>

        {error && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>}
      </Box>

      {/* Right: Preview */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
        {!ad && !generating && (
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 2 }}>
            <Box sx={{ width: 88, height: 88, borderRadius: 4, bgcolor: alpha('#E8603C', 0.12), display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px dashed ${alpha('#E8603C', 0.3)}` }}>
              <AutoAwesomeIcon sx={{ fontSize: 38, color: alpha('#E8603C', 0.5) }} />
            </Box>
            <Typography variant="h6" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>Arte & Copy</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 320 }}>
              Post único com headline, copy, CTA e geração de imagem via Vertex AI Imagen 4.
            </Typography>
          </Box>
        )}

        {generating && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
            <CircularProgress color="primary" size={40} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Criando com IA…</Typography>
          </Box>
        )}

        {ad && (
          <Grid container spacing={3} sx={{ maxWidth: 900, mx: 'auto' }}>
            {/* Visual mock */}
            <Grid item xs={12} md={5}>
              <Box sx={{ aspectRatio: '1/1', borderRadius: 3, bgcolor: '#E8603C', p: 3, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative', overflow: 'hidden' }}>
                {imageUrl && (
                  <Box component="img" src={imageUrl} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />
                )}
                <Box sx={{ position: 'absolute', bottom: 12, right: 14 }}>
                  <Typography sx={{ fontSize: '0.6rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', fontFamily: '"Montserrat",sans-serif', letterSpacing: '0.15em' }}>DQEF</Typography>
                </Box>
                <Box sx={{ position: 'relative', zIndex: 1 }}>
                  <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.1rem', color: '#fff', textTransform: 'uppercase', lineHeight: 1.15, mb: 1 }}>
                    {ad.headline}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5, mb: 2 }}>
                    {ad.subtext}
                  </Typography>
                  <Box sx={{ display: 'inline-flex', px: 2, py: 0.75, borderRadius: 100, border: '2px solid rgba(255,255,255,0.8)' }}>
                    <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '0.7rem', color: '#fff', letterSpacing: '0.04em' }}>
                      {ad.cta}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Button
                fullWidth variant="outlined" size="small"
                startIcon={genImg ? <CircularProgress size={14} /> : imageUrl ? <CheckCircleIcon sx={{ color: '#34A853' }} /> : <ImageIcon />}
                onClick={generateImage}
                disabled={genImg || !!imageUrl}
                sx={{ mt: 1.5, color: imageUrl ? '#34A853' : 'primary.main', borderColor: imageUrl ? alpha('#34A853', 0.4) : undefined }}
              >
                {genImg ? 'Gerando imagem…' : imageUrl ? 'Imagem gerada ✓' : 'Gerar imagem com Imagen 4'}
              </Button>
            </Grid>

            {/* Copy details */}
            <Grid item xs={12} md={7}>
              <Stack spacing={2}>
                {[
                  { label: 'Headline', value: ad.headline },
                  { label: 'Body Copy', value: ad.subtext },
                  { label: 'CTA', value: ad.cta },
                ].map((item) => (
                  <Card key={item.label}>
                    <CardContent sx={{ p: '14px 16px !important' }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.5}>
                        <Typography variant="overline" sx={{ fontSize: '0.65rem' }}>{item.label}</Typography>
                        <Button size="small" startIcon={<ContentCopyIcon sx={{ fontSize: 12 }} />}
                          onClick={() => copy(item.value)} sx={{ fontSize: '0.7rem', py: 0.25, px: 1 }}>
                          Copiar
                        </Button>
                      </Stack>
                      <Typography sx={{ fontFamily: item.label === 'Headline' ? '"Montserrat",sans-serif' : 'inherit', fontWeight: item.label === 'Headline' ? 800 : 400, color: 'text.primary', textTransform: item.label === 'Headline' ? 'uppercase' : 'none' }}>
                        {item.value}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}

                <Card>
                  <CardContent sx={{ p: '14px 16px !important' }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" mb={0.5}>
                      <Typography variant="overline" sx={{ fontSize: '0.65rem' }}>Caption + Hashtags</Typography>
                      <Button size="small" startIcon={<ContentCopyIcon sx={{ fontSize: 12 }} />}
                        onClick={() => copy(`${ad.caption}\n\n${ad.hashtags?.join(' ')}`)} sx={{ fontSize: '0.7rem', py: 0.25, px: 1 }}>
                        Copiar
                      </Button>
                    </Stack>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, mb: 1 }}>{ad.caption}</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {ad.hashtags?.map((h) => (
                        <Chip key={h} label={h} size="small" sx={{ fontSize: '0.7rem', bgcolor: alpha('#E8603C', 0.10), color: '#E8603C' }} />
                      ))}
                    </Box>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ p: '14px 16px !important' }}>
                    <Typography variant="overline" sx={{ fontSize: '0.65rem', mb: 0.5, display: 'block' }}>Raciocínio Estratégico</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, fontStyle: 'italic' }}>
                      {ad.copyRationale}
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        )}
      </Box>

      <Snackbar open={!!snack} autoHideDuration={2000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
