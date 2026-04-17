'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box, Card, CardContent, Button, Typography, alpha,
} from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [loading, user, router]);

  const handleGoogleLogin = () => {
    // Redireciona diretamente para o dashboard
    router.replace('/dashboard');
  };

  return (
    <Box
      sx={{
        minHeight:       '100vh',
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        bgcolor:         'background.default',
        position:        'relative',
        overflow:        'hidden',
        p:               2,
      }}
    >
      {/* Decorative background blobs */}
      <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <Box sx={{
          position: 'absolute', top: '-20%', left: '-10%',
          width: 600, height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha('#E8603C', 0.12)} 0%, transparent 70%)`,
        }} />
        <Box sx={{
          position: 'absolute', bottom: '-15%', right: '-10%',
          width: 500, height: 500,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha('#00A7B5', 0.09)} 0%, transparent 70%)`,
        }} />
        {/* Grid pattern */}
        <Box sx={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
      </Box>

      <Box sx={{ position: 'relative', width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            component="img"
            src="/logos/Iusim-logo-and-type-white.png"
            alt="Iusim"
            sx={{
              height: 48,
              width: 'auto',
              mb: 2,
              objectFit: 'contain',
            }}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Marketing Hub
          </Typography>
        </Box>

        {/* Card */}
        <Card>
          <CardContent sx={{ p: '32px !important' }}>
            <Typography
              variant="h6"
              sx={{ fontFamily: '"Montserrat", sans-serif', fontWeight: 700, mb: 0.5 }}
            >
              Entrar na conta
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Entre com sua conta Google para acessar a plataforma.
            </Typography>

            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleGoogleLogin}
              disabled={loading}
              sx={{
                mt:         1,
                height:     48,
                fontFamily: '"Inter", sans-serif',
                fontWeight: 700,
                letterSpacing: '0.30em',
                textTransform: 'uppercase',
                fontSize: '0.625rem',
                borderRadius: 0,
                boxShadow: `0 4px 16px ${alpha('#f5f0ea', 0.4)}`,
                '&:hover': { boxShadow: `0 6px 20px ${alpha('#f5f0ea', 0.5)}` },
              }}
            >
              {loading ? 'CARREGANDO...' : 'ENTRAR COM GOOGLE'}
            </Button>
          </CardContent>
        </Card>

        {/* Tagline */}
        <Typography
          variant="caption"
          sx={{ display: 'block', textAlign: 'center', mt: 3, color: 'text.secondary' }}
        >
          pronto. resolvido.
        </Typography>
      </Box>
    </Box>
  );
}
