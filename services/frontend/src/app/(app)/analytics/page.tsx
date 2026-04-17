'use client';
import {
  Box, Card, CardContent, Typography, Stack, Chip, Grid,
  Button, alpha, LinearProgress,
} from '@mui/material';
import BarChartIcon    from '@mui/icons-material/BarChart';
import TrendingUpIcon  from '@mui/icons-material/TrendingUp';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LinkOffIcon     from '@mui/icons-material/LinkOff';

const INTEGRATIONS = [
  { name: 'Google Analytics 4', desc: 'Tráfego, conversões, sessões', icon: '📊', connected: false, color: '#E37400' },
  { name: 'Google Ads',         desc: 'CPC, CTR, ROAS das campanhas', icon: '🎯', connected: false, color: '#4285F4' },
  { name: 'Meta Ads',           desc: 'Facebook & Instagram performance', icon: '📘', connected: false, color: '#1877F2' },
];

const DEMO_METRICS = [
  { label: 'Impressões (7d)',   value: '284.3k', delta: '+12.4%', up: true  },
  { label: 'Cliques (7d)',      value:  '8.9k',  delta:  '+7.1%', up: true  },
  { label: 'CTR Médio',         value:  '3.13%', delta:  '-0.4%', up: false },
  { label: 'ROAS Médio',        value:   '4.2x', delta: '+18.0%', up: true  },
];

export default function AnalyticsPage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase' }}>
          Analytics
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          Performance centralizada de todas as plataformas
        </Typography>
      </Box>

      {/* Demo metrics */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {DEMO_METRICS.map((m) => (
          <Grid item xs={6} md={3} key={m.label}>
            <Card>
              <CardContent>
                <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.75rem', color: 'text.primary', lineHeight: 1 }}>
                  {m.value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>{m.label}</Typography>
                <Chip
                  label={m.delta}
                  size="small"
                  sx={{ mt: 1, height: 20, fontSize: '0.7rem', fontWeight: 700,
                    bgcolor: alpha(m.up ? '#34A853' : '#EA4335', 0.14),
                    color:   m.up ? '#34A853' : '#EA4335' }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Integrations */}
      <Typography variant="overline" sx={{ mb: 2, display: 'block' }}>
        Integrações de Dados
      </Typography>
      <Stack spacing={2} sx={{ maxWidth: 680 }}>
        {INTEGRATIONS.map((intg) => (
          <Card key={intg.name}>
            <CardContent sx={{ p: '20px 24px !important' }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 48, height: 48, borderRadius: 2, flexShrink: 0,
                    bgcolor: alpha(intg.color, 0.15),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.5rem',
                  }}
                >
                  {intg.icon}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1} mb={0.25}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.9375rem' }}>{intg.name}</Typography>
                    <Chip
                      icon={<LinkOffIcon sx={{ fontSize: '12px !important' }} />}
                      label="Não conectado"
                      size="small"
                      sx={{ height: 20, fontSize: '0.68rem', bgcolor: alpha('#9AA0A6', 0.12), color: '#9AA0A6' }}
                    />
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{intg.desc}</Typography>
                </Box>
                <Button
                  variant="outlined" size="small"
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                  disabled
                  sx={{ flexShrink: 0, fontSize: '0.8rem' }}
                >
                  Conectar
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Card sx={{ mt: 3, maxWidth: 680, border: `1px solid ${alpha('#E8603C', 0.25)}` }}>
        <CardContent sx={{ p: '20px 24px !important' }}>
          <Stack direction="row" spacing={2} alignItems="flex-start">
            <BarChartIcon sx={{ color: 'primary.main', mt: 0.25, flexShrink: 0 }} />
            <Box>
              <Typography sx={{ fontWeight: 700, mb: 0.5 }}>Integrações em Desenvolvimento</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                As APIs de dados (Google Analytics, Meta Ads, Google Ads) estão previstas para a Fase 4 da migração GCP.
                Os dados de performance serão armazenados no Cloud SQL e exibidos em tempo real aqui.
              </Typography>
              <Box sx={{ mt: 1.5 }}>
                <LinearProgress variant="determinate" value={25} color="primary" sx={{ height: 4, borderRadius: 100 }} />
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>Fase 4 — 25% concluída</Typography>
              </Box>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
