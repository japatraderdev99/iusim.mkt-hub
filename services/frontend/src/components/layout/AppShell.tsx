'use client';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box, AppBar, Toolbar, IconButton, Typography,
  InputBase, Avatar, Tooltip, alpha, Badge, Stack,
} from '@mui/material';
import MenuIcon          from '@mui/icons-material/Menu';
import MenuOpenIcon      from '@mui/icons-material/MenuOpen';
import SearchIcon        from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import Sidebar, { DRAWER_WIDTH, DRAWER_WIDTH_MINI } from './Sidebar';
import { useAuth } from '@/contexts/AuthContext';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':       'Dashboard',
  '/carrosseis':      'Carrosséis IA',
  '/criativo':        'Arte & Copy',
  '/video-ia':        'Vídeo IA',
  '/campanhas':       'Campanhas',
  '/calendario':      'Calendário',
  '/biblioteca':      'Biblioteca de Mídia',
  '/analytics':       'Analytics',
  '/canais-organicos':'Canais Orgânicos',
  '/brand-kit':       'Brand Kit',
  '/estrategia':      'Estratégia',
  '/forum':           'Fórum',
};

interface Props { children: React.ReactNode }

export default function AppShell({ children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mini,       setMini]       = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  const title = PAGE_TITLES[pathname] || 'Iusim Marketing Hub';
  const drawerW = mini ? DRAWER_WIDTH_MINI : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar */}
      <Sidebar open={mobileOpen} mini={mini} onClose={() => setMobileOpen(false)} />

      {/* Main area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width:    { md: `calc(100% - ${drawerW}px)` },
          ml:       { md: `${drawerW}px` },
          transition:'margin 250ms cubic-bezier(0.4,0,0.2,1), width 250ms cubic-bezier(0.4,0,0.2,1)',
          display:  'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        {/* ── Top App Bar ────────────────────────────────────────────── */}
        <AppBar
          position="sticky"
          sx={{
            zIndex: (t) => t.zIndex.drawer - 1,
            backdropFilter: 'blur(10px)',
            bgcolor: alpha('#202124', 0.95),
          }}
        >
          <Toolbar sx={{ gap: 1, minHeight: '60px !important', px: { xs: 1.5, sm: 2 } }}>

            {/* Mobile menu toggle */}
            <IconButton
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{ display: { md: 'none' }, color: 'text.secondary' }}
            >
              {mobileOpen ? <MenuOpenIcon /> : <MenuIcon />}
            </IconButton>

            {/* Desktop sidebar collapse toggle */}
            <IconButton
              onClick={() => setMini(!mini)}
              sx={{
                display: { xs: 'none', md: 'flex' },
                color: 'text.secondary',
                transform: mini ? 'rotate(0deg)' : 'rotate(180deg)',
                transition: 'transform 250ms',
              }}
            >
              <KeyboardArrowRightIcon />
            </IconButton>

            {/* Page title */}
            <Typography
              sx={{
                fontFamily:   '"Noto Serif", Georgia, serif',
                fontWeight:   400,
                fontSize:     '0.9375rem',
                color:        'text.primary',
                letterSpacing:'-0.02em',
                display:      { xs: 'none', sm: 'block' },
              }}
            >
              {title}
            </Typography>

            {/* Search */}
            <Box
              sx={{
                ml:           { sm: 3 },
                flexGrow:     1,
                maxWidth:     480,
                display:      { xs: 'none', lg: 'flex' },
                alignItems:   'center',
                gap:          1,
                bgcolor:      'rgba(255,255,255,0.05)',
                border:       '1px solid rgba(255,255,255,0.10)',
                borderRadius: 100,
                px:           2,
                py:           0.75,
                cursor:       'text',
                transition:   'border-color 200ms, background-color 200ms',
                '&:hover': {
                  bgcolor:      'rgba(255,255,255,0.07)',
                  borderColor:  'rgba(255,255,255,0.18)',
                },
              }}
            >
              <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              <InputBase
                placeholder="Pesquisar campanhas, criativos..."
                sx={{ flex: 1, fontSize: '0.875rem', color: 'text.secondary' }}
              />
              <Box
                sx={{
                  px:           1, py: 0.25,
                  borderRadius: 6,
                  bgcolor:      'rgba(255,255,255,0.07)',
                  fontSize:     '0.65rem',
                  color:        'text.secondary',
                  fontFamily:   'monospace',
                  lineHeight:   1.5,
                }}
              >
                ⌘K
              </Box>
            </Box>

            <Box sx={{ flex: 1 }} />

            {/* Notifications */}
            <Tooltip title="Notificações">
              <IconButton sx={{ color: 'text.secondary' }}>
                <Badge badgeContent={2} color="primary">
                  <NotificationsIcon sx={{ fontSize: 20 }} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Avatar chip */}
            <Stack direction="row" alignItems="center" spacing={1}
              sx={{
                ml:           0.5,
                px:           1.5,
                py:           0.5,
                borderRadius: 100,
                border:       '1px solid rgba(255,255,255,0.10)',
                cursor:       'pointer',
                '&:hover':    { bgcolor: 'rgba(255,255,255,0.06)' },
                transition:   'background-color 150ms',
              }}
            >
              <Avatar
                sx={{ width: 26, height: 26, bgcolor: alpha('#f5f0ea', 0.25), color: 'primary.main', fontSize: '0.75rem', fontWeight: 700 }}
              >
                {(user?.email?.[0] || 'U').toUpperCase()}
              </Avatar>
              <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>
                {user?.email?.split('@')[0] || 'Usuário'}
              </Typography>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* ── Page Content ───────────────────────────────────────────── */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
