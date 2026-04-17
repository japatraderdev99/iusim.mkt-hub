'use client';
import {
  Box, Card, CardContent, Typography, Stack, Chip, Grid,
  Divider, alpha, Button, Tooltip,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useState } from 'react';

const COLORS = [
  { name: 'Coral Principal',  hex: '#E8603C', role: 'Primary',   usage: 'Fundos, CTAs, destaques' },
  { name: 'Teal Acento',      hex: '#00A7B5', role: 'Secondary', usage: 'Destaques secundários, links' },
  { name: 'Branco Puro',      hex: '#FFFFFF', role: 'Text',      usage: 'Texto sobre fundos escuros e coral' },
  { name: 'Cinza Escuro',     hex: '#0D0D0D', role: 'Background',usage: 'Fundo principal da aplicação' },
  { name: 'Superfície',       hex: '#1A1A1A', role: 'Surface',   usage: 'Cards e painéis' },
  { name: 'Sucesso',          hex: '#34A853', role: 'Success',   usage: 'Confirmações, publicado' },
  { name: 'Atenção',          hex: '#FBBC04', role: 'Warning',   usage: 'Revisão, avisos' },
  { name: 'Erro',             hex: '#EA4335', role: 'Error',     usage: 'Erros, deletar' },
];

const TYPOGRAPHY = [
  { family: 'Montserrat', weight: '900', size: '2.25rem',   style: 'UPPERCASE',  role: 'Headings / Display', sample: 'PRONTO. RESOLVIDO.' },
  { family: 'Montserrat', weight: '700', size: '1.375rem',  style: 'Title Case', role: 'Títulos de seção',   sample: 'Marketing Hub' },
  { family: 'Inter',      weight: '600', size: '0.9375rem', style: 'Normal',     role: 'Subtítulos & Labels', sample: 'Profissional Liberal' },
  { family: 'Inter',      weight: '400', size: '0.875rem',  style: 'Normal',     role: 'Corpo de texto',     sample: 'Conteúdo que converte.' },
  { family: 'Inter',      weight: '400', size: '0.75rem',   style: 'Uppercase',  role: 'Captions / Labels',  sample: 'ENGAJAMENTO ORGÂNICO' },
];

const PRINCIPLES = [
  { title: 'Silêncio e Verdade',    desc: 'Comunicação sem ruído. Cada palavra existe por uma razão.' },
  { title: 'Autenticidade Brasileira', desc: 'Fotografia documental quente. Realidade, não estoque.' },
  { title: 'Zero Jargão',           desc: 'Par para par. Linguagem direta, sem corporativismo.' },
  { title: 'Dados Reais',           desc: 'Números concretos. Fontes verificadas ou omitidas.' },
];

function ColorSwatch({ name, hex, role, usage }: { name: string; hex: string; role: string; usage: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Card>
      <Box sx={{ height: 80, bgcolor: hex, borderRadius: '12px 12px 0 0', position: 'relative' }}>
        <Chip
          label={role}
          size="small"
          sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: '0.65rem', height: 20 }}
        />
      </Box>
      <CardContent sx={{ p: '12px 16px !important' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: '0.8125rem', lineHeight: 1.2 }}>{name}</Typography>
            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'primary.main', fontWeight: 600 }}>{hex}</Typography>
          </Box>
          <Tooltip title={copied ? 'Copiado!' : 'Copiar HEX'}>
            <Button size="small" onClick={copy} sx={{ minWidth: 0, p: 0.75, color: copied ? '#34A853' : 'text.secondary' }}>
              {copied ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : <ContentCopyIcon sx={{ fontSize: 16 }} />}
            </Button>
          </Tooltip>
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block', lineHeight: 1.4 }}>{usage}</Typography>
      </CardContent>
    </Card>
  );
}

export default function BrandKitPage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1200, mx: 'auto' }}>

      {/* Header */}
      <Box sx={{ mb: 5 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={1}>
          <Box
            sx={{
              width: 48, height: 48, borderRadius: 3,
              bgcolor: 'primary.main',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, color: '#fff', fontSize: '1rem', letterSpacing: '0.05em' }}>
              DQ
            </Typography>
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1 }}>
              Brand Kit
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              DQEF Studio — Identidade Visual Oficial
            </Typography>
          </Box>
        </Stack>

        {/* Principles chips */}
        <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.75} mt={2}>
          {PRINCIPLES.map((p) => (
            <Tooltip key={p.title} title={p.desc} placement="bottom">
              <Chip
                label={p.title}
                size="small"
                sx={{ bgcolor: alpha('#E8603C', 0.10), color: '#E8603C', fontWeight: 600, cursor: 'help' }}
              />
            </Tooltip>
          ))}
        </Stack>
      </Box>

      {/* Colors */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="overline" sx={{ mb: 2, display: 'block' }}>Paleta de Cores</Typography>
        <Grid container spacing={2}>
          {COLORS.map((c) => (
            <Grid item xs={6} sm={4} md={3} key={c.hex}>
              <ColorSwatch {...c} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Divider sx={{ mb: 4 }} />

      {/* Typography */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="overline" sx={{ mb: 2.5, display: 'block' }}>Sistema Tipográfico</Typography>
        <Stack spacing={1.5}>
          {TYPOGRAPHY.map((t, i) => (
            <Card key={i}>
              <CardContent sx={{ p: '16px 20px !important' }}>
                <Stack direction="row" alignItems="center" spacing={3}>
                  <Box sx={{ width: 180, flexShrink: 0 }}>
                    <Typography
                      sx={{
                        fontFamily: t.family === 'Montserrat' ? '"Montserrat",sans-serif' : '"Inter",sans-serif',
                        fontWeight: t.weight,
                        fontSize:   t.size,
                        textTransform: t.style === 'UPPERCASE' ? 'uppercase' : 'none',
                        lineHeight: 1.15,
                        color:      'text.primary',
                      }}
                    >
                      {t.sample}
                    </Typography>
                  </Box>
                  <Divider orientation="vertical" flexItem />
                  <Box>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: 'text.primary' }}>{t.role}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {t.family} · {t.weight}w · {t.size} · {t.style}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Box>

      <Divider sx={{ mb: 4 }} />

      {/* Slogan + Philosophy */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', border: `1px solid ${alpha('#E8603C', 0.3)}` }}>
            <CardContent sx={{ p: '24px !important' }}>
              <Typography variant="overline" sx={{ mb: 2, display: 'block', color: 'primary.main' }}>Slogan Oficial</Typography>
              <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.75rem', color: 'text.primary', lineHeight: 1.1, textTransform: 'lowercase', letterSpacing: '-0.01em' }}>
                pronto.<br />resolvido.
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.7 }}>
                Usado sempre no CTA do último slide de carrosséis. Evoca alívio e resolução imediata — a promessa central da marca.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: '24px !important' }}>
              <Typography variant="overline" sx={{ mb: 2, display: 'block' }}>Diretriz Fotográfica</Typography>
              <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '1rem', color: 'text.primary', mb: 1.5 }}>
                Brazilian Editorial Photography
              </Typography>
              <Stack spacing={1}>
                {[
                  'Profissional liberal autônomo 30-50 anos',
                  'Ambiente autêntico: home office, estúdio, clínica',
                  'Documentary truth · natural light · warm amber',
                  'PROIBIDO: escritório corporativo, stock americano',
                  'PROIBIDO: estereótipos, roupas sujas, favela',
                ].map((rule) => (
                  <Stack key={rule} direction="row" spacing={1} alignItems="flex-start">
                    <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: rule.startsWith('PRO') ? '#EA4335' : '#E8603C', mt: '6px', flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>{rule}</Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
