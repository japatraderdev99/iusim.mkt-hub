'use client';
import { useRouter } from 'next/navigation';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Stack, LinearProgress, alpha, Skeleton, IconButton, Tooltip,
} from '@mui/material';
import AutoAwesomeIcon    from '@mui/icons-material/AutoAwesome';
import ViewCarouselIcon   from '@mui/icons-material/ViewCarousel';
import CampaignIcon       from '@mui/icons-material/Campaign';
import BarChartIcon       from '@mui/icons-material/BarChart';
import TrendingUpIcon     from '@mui/icons-material/TrendingUp';
import ArrowUpwardIcon    from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon  from '@mui/icons-material/ArrowDownward';
import ArrowForwardIcon   from '@mui/icons-material/ArrowForward';
import FlashOnIcon        from '@mui/icons-material/FlashOn';
import { useAuth } from '@/contexts/AuthContext';

// ── Static demo data (replace with real Supabase queries) ──────────────────
const KPIs = [
  { label: 'Criativos Gerados', value: '142', delta: '+18%', up: true,  icon: AutoAwesomeIcon,  color: '#E8603C' },
  { label: 'Carrosséis Ativos', value:  '31', delta:  '+6%', up: true,  icon: ViewCarouselIcon, color: '#00A7B5' },
  { label: 'Campanhas em Ar',   value:   '8', delta: '-2%',  up: false, icon: CampaignIcon,     color: '#FBBC04' },
  { label: 'Engaj. Médio',      value: '4.7%',delta: '+0.9%',up: true,  icon: BarChartIcon,     color: '#34A853' },
];

const QUICK_ACTIONS = [
  { label: 'Carrossel Direto',  desc: '5 slides de impacto',         icon: ViewCarouselIcon, path: '/carrosseis', color: '#E8603C' },
  { label: 'Arte & Copy',        desc: 'Post único com IA',           icon: AutoAwesomeIcon,  path: '/criativo',   color: '#00A7B5' },
  { label: 'Nova Campanha',      desc: 'Organize seus criativos',     icon: CampaignIcon,     path: '/campanhas',  color: '#FBBC04' },
  { label: 'Ver Analytics',      desc: 'Performance das campanhas',   icon: TrendingUpIcon,   path: '/analytics',  color: '#34A853' },
];

const RECENT_ACTIVITY = [
  { type: 'carousel',  title: 'CONSULTOR FINANCEIRO SEM PRESENÇA', time: 'há 2 horas',  angle: 'URGÊNCIA ⏰',  status: 'Gerado' },
  { type: 'creative',  title: 'POST DESIGN ARQUITETO INDEPENDENTE', time: 'há 5 horas',  angle: 'ORGULHO 🏆',  status: 'Aprovado' },
  { type: 'carousel',  title: 'O PREÇO DO MEDO DE COBRAR CARO',    time: 'ontem',       angle: 'RAIVA 🔥',    status: 'Publicado' },
  { type: 'campaign',  title: 'Lançamento Mentoria Q2 2026',        time: 'ontem',       angle: 'Campanha',    status: 'Ativo' },
];

const STATUS_COLORS: Record<string, string> = {
  'Gerado':    '#9AA0A6',
  'Aprovado':  '#00A7B5',
  'Publicado': '#34A853',
  'Ativo':     '#E8603C',
};

function HealthGauge({ score }: { score: number }) {
  const color = score >= 70 ? '#34A853' : score >= 40 ? '#FBBC04' : '#EA4335';
  const label = score >= 70 ? 'SAUDÁVEL' : score >= 40 ? 'ATENÇÃO' : 'CRÍTICO';
  const r = 44, cx = 56, cy = 56;
  const circ = 2 * Math.PI * r;
  const dash  = circ * (score / 100);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      <Box sx={{ position: 'relative', width: 112, height: 112 }}>
        <svg width={112} height={112} viewBox="0 0 112 112" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
          <circle
            cx={cx} cy={cy} r={r} fill="none"
            stroke={color} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={`${dash} ${circ - dash}`}
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <Box
          sx={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.75rem', color, lineHeight: 1 }}>
            {score}
          </Typography>
          <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, color, letterSpacing: '0.1em' }}>
            {label}
          </Typography>
        </Box>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Score da Marca</Typography>
    </Box>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router   = useRouter();
  const firstName = user?.email?.split('@')[0]?.split('.')[0] || 'Criativo';

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1400, mx: 'auto' }}>

      {/* ── Header ──────────────────────────────────────────────────── */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
          <Box>
            <Typography
              variant="h4"
              sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1 }}
            >
              Olá, {firstName.charAt(0).toUpperCase() + firstName.slice(1)} 👋
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Segunda-feira, 14 de abril de 2026 · DQEF Studio MVP v1.0
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<FlashOnIcon />}
            onClick={() => router.push('/carrosseis')}
            sx={{
              fontFamily: '"Montserrat",sans-serif',
              fontWeight: 800,
              letterSpacing: '0.04em',
              boxShadow: (t) => `0 4px 16px ${alpha(t.palette.primary.main, 0.4)}`,
              '&:hover': { boxShadow: (t) => `0 6px 20px ${alpha(t.palette.primary.main, 0.5)}` },
            }}
          >
            GERAR AGORA
          </Button>
        </Stack>
      </Box>

      {/* ── KPI Grid ────────────────────────────────────────────────── */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {KPIs.map((kpi) => (
          <Grid item xs={6} md={3} key={kpi.label}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
                  <Box
                    sx={{
                      width: 38, height: 38, borderRadius: 2,
                      bgcolor: alpha(kpi.color, 0.14),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <kpi.icon sx={{ fontSize: 20, color: kpi.color }} />
                  </Box>
                  <Chip
                    icon={kpi.up ? <ArrowUpwardIcon sx={{ fontSize: '12px !important' }} /> : <ArrowDownwardIcon sx={{ fontSize: '12px !important' }} />}
                    label={kpi.delta}
                    size="small"
                    sx={{
                      height:     22,
                      fontSize:   '0.7rem',
                      fontWeight: 700,
                      bgcolor:    alpha(kpi.up ? '#34A853' : '#EA4335', 0.14),
                      color:      kpi.up ? '#34A853' : '#EA4335',
                      '& .MuiChip-icon': { color: 'inherit' },
                    }}
                  />
                </Stack>
                <Typography
                  sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.75rem', lineHeight: 1, color: 'text.primary' }}
                >
                  {kpi.value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                  {kpi.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* ── Main content grid ───────────────────────────────────────── */}
      <Grid container spacing={3}>

        {/* Quick Actions */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
                <Typography variant="h6" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>
                  Ações Rápidas
                </Typography>
                <Chip label="DQEF AI" size="small" color="primary" />
              </Stack>
              <Grid container spacing={2}>
                {QUICK_ACTIONS.map((action) => (
                  <Grid item xs={12} sm={6} key={action.label}>
                    <Box
                      onClick={() => router.push(action.path)}
                      sx={{
                        p:            2,
                        borderRadius: 3,
                        border:       '1px solid rgba(255,255,255,0.08)',
                        cursor:       'pointer',
                        display:      'flex',
                        alignItems:   'center',
                        gap:          2,
                        transition:   'all 200ms',
                        '&:hover': {
                          borderColor: alpha(action.color, 0.4),
                          bgcolor:     alpha(action.color, 0.06),
                          transform:   'translateY(-1px)',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 44, height: 44, borderRadius: 2,
                          bgcolor: alpha(action.color, 0.14),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <action.icon sx={{ fontSize: 22, color: action.color }} />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.2 }}>
                          {action.label}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {action.desc}
                        </Typography>
                      </Box>
                      <ArrowForwardIcon sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0 }} />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Brand Score */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 3 }}>
              <Typography variant="h6" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, mb: 2.5, alignSelf: 'flex-start' }}>
                Saúde da Marca
              </Typography>
              <HealthGauge score={72} />
              <Stack spacing={1.5} sx={{ mt: 3, width: '100%' }}>
                {[
                  { label: 'Consistência Visual', value: 85 },
                  { label: 'Frequência de Conteúdo', value: 60 },
                  { label: 'Engajamento Orgânico', value: 70 },
                ].map((m) => (
                  <Box key={m.label}>
                    <Stack direction="row" justifyContent="space-between" mb={0.5}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{m.label}</Typography>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary' }}>{m.value}%</Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={m.value} color="primary" />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
                <Typography variant="h6" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>
                  Atividade Recente
                </Typography>
                <Button variant="text" size="small" endIcon={<ArrowForwardIcon />} sx={{ color: 'primary.main' }}>
                  Ver tudo
                </Button>
              </Stack>
              <Stack spacing={0}>
                {RECENT_ACTIVITY.map((item, i) => (
                  <Box key={i}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={2}
                      sx={{ py: 1.5, cursor: 'pointer', borderRadius: 2, px: 1, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' } }}
                    >
                      <Box
                        sx={{
                          width: 36, height: 36, borderRadius: 2, flexShrink: 0,
                          bgcolor: alpha(item.type === 'carousel' ? '#E8603C' : item.type === 'campaign' ? '#FBBC04' : '#00A7B5', 0.14),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        {item.type === 'carousel' ? <ViewCarouselIcon sx={{ fontSize: 18, color: '#E8603C' }} />
                          : item.type === 'campaign' ? <CampaignIcon sx={{ fontSize: 18, color: '#FBBC04' }} />
                          : <AutoAwesomeIcon sx={{ fontSize: 18, color: '#00A7B5' }} />}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          sx={{ fontWeight: 600, fontSize: '0.8125rem', fontFamily: '"Montserrat",sans-serif', lineHeight: 1.2 }}
                          noWrap
                        >
                          {item.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {item.angle} · {item.time}
                        </Typography>
                      </Box>
                      <Chip
                        label={item.status}
                        size="small"
                        sx={{
                          height: 22, fontSize: '0.7rem', fontWeight: 600,
                          bgcolor: alpha(STATUS_COLORS[item.status] || '#9AA0A6', 0.14),
                          color:   STATUS_COLORS[item.status] || '#9AA0A6',
                          flexShrink: 0,
                        }}
                      />
                    </Stack>
                    {i < RECENT_ACTIVITY.length - 1 && (
                      <Box sx={{ height: '1px', bgcolor: 'divider', mx: 1 }} />
                    )}
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  );
}
