'use client';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Tooltip, Divider, alpha,
} from '@mui/material';
import DashboardIcon       from '@mui/icons-material/Dashboard';
import AutoAwesomeIcon     from '@mui/icons-material/AutoAwesome';
import ViewCarouselIcon    from '@mui/icons-material/ViewCarousel';
import VideoLibraryIcon    from '@mui/icons-material/VideoLibrary';
import CampaignIcon        from '@mui/icons-material/Campaign';
import CalendarMonthIcon   from '@mui/icons-material/CalendarMonth';
import PhotoLibraryIcon    from '@mui/icons-material/PhotoLibrary';
import BarChartIcon        from '@mui/icons-material/BarChart';
import PaletteIcon         from '@mui/icons-material/Palette';
import TrackChangesIcon    from '@mui/icons-material/TrackChanges';
import ForumIcon           from '@mui/icons-material/Forum';
import TuneIcon            from '@mui/icons-material/Tune';
import LogoutIcon          from '@mui/icons-material/Logout';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { useAuth } from '@/contexts/AuthContext';

export const DRAWER_WIDTH        = 240;
export const DRAWER_WIDTH_MINI   = 64;

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
  badge?: boolean;
}

const NAV: NavGroup[] = [
  {
    label: '',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon, badge: true },
    ],
  },
  {
    label: 'Criativo IA',
    items: [
      { path: '/carrosseis', label: 'Carrosséis',  icon: ViewCarouselIcon },
      { path: '/criativo',   label: 'Arte & Copy',  icon: AutoAwesomeIcon  },
      { path: '/video-ia',   label: 'Vídeo IA',     icon: VideoLibraryIcon },
    ],
  },
  {
    label: 'Gestão',
    items: [
      { path: '/campanhas',  label: 'Campanhas',     icon: CampaignIcon },
      { path: '/calendario', label: 'Calendário',    icon: CalendarMonthIcon },
      { path: '/biblioteca', label: 'Biblioteca',    icon: PhotoLibraryIcon },
    ],
  },
  {
    label: 'Análise',
    items: [
      { path: '/analytics',         label: 'Analytics',        icon: BarChartIcon },
      { path: '/canais-organicos',  label: 'Canais Orgânicos', icon: TrackChangesIcon },
    ],
  },
  {
    label: 'Marca',
    items: [
      { path: '/brand-kit',  label: 'Brand Kit',  icon: PaletteIcon },
      { path: '/estrategia', label: 'Estratégia', icon: TuneIcon },
      { path: '/forum',      label: 'Fórum',      icon: ForumIcon },
    ],
  },
];

interface Props {
  open: boolean;
  mini: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, mini, onClose }: Props) {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, signOut } = useAuth();

  const navigate = (path: string) => {
    router.push(path);
    onClose(); // close mobile drawer
  };

  const drawerContent = (
    <Box
      sx={{
        display:        'flex',
        flexDirection:  'column',
        height:         '100%',
        overflow:       'hidden',
        bgcolor:        '#1E1F22',
      }}
    >
      {/* ── Logo ─────────────────────────────────────────────────────── */}
      <Box
        sx={{
          height:      64,
          display:     'flex',
          alignItems:  'center',
          px:          2,
          gap:         1.5,
          borderBottom:'1px solid rgba(255,255,255,0.08)',
          flexShrink:  0,
        }}
      >
        <Box
          component="img"
          src="/logos/Iusim-logo-and-type-white.png"
          alt="Iusim"
          sx={{
            height: mini ? 28 : 32,
            width: 'auto',
            objectFit: 'contain',
          }}
        />
        {!mini && (
          <Box sx={{ lineHeight: 1.2 }}>
            <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', lineHeight: 1.2 }}>
              Marketing Hub
            </Typography>
          </Box>
        )}
      </Box>

      {/* ── Navigation ───────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        {NAV.map((group, gi) => (
          <Box key={gi}>
            {group.label && !mini && (
              <Typography
                variant="overline"
                sx={{ px: 2.5, pt: gi === 0 ? 1 : 2, pb: 0.5, display: 'block', fontSize: '0.65rem' }}
              >
                {group.label}
              </Typography>
            )}
            {group.label && mini && gi > 0 && (
              <Divider sx={{ my: 1, mx: 1, borderColor: 'rgba(255,255,255,0.07)' }} />
            )}
            <List dense disablePadding>
              {group.items.map((item) => {
                const active = pathname === item.path || pathname.startsWith(item.path + '/');
                const btn = (
                  <ListItemButton
                    key={item.path}
                    selected={active}
                    onClick={() => navigate(item.path)}
                    sx={{
                      mx: 1,
                      px: mini ? 1.5 : 1.5,
                      py: 0.875,
                      justifyContent: mini ? 'center' : 'flex-start',
                      minHeight: 40,
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: mini ? 0 : 36,
                        color:    active ? 'primary.main' : 'text.secondary',
                        justifyContent: 'center',
                      }}
                    >
                      <item.icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    {!mini && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          sx: {
                            color:      active ? 'primary.main' : 'text.primary',
                            fontWeight: active ? 600 : 500,
                          },
                        }}
                      />
                    )}
                    {!mini && item.badge && (
                      <FiberManualRecordIcon sx={{ fontSize: 7, color: 'primary.main', ml: 0.5 }} />
                    )}
                  </ListItemButton>
                );

                return mini ? (
                  <Tooltip key={item.path} title={item.label} placement="right">
                    {btn}
                  </Tooltip>
                ) : btn;
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* ── Footer: user + sign-out ───────────────────────────────────── */}
      <Box
        sx={{
          borderTop:  '1px solid rgba(255,255,255,0.08)',
          p:          1.5,
          display:    'flex',
          alignItems: 'center',
          gap:        1.5,
          flexShrink: 0,
        }}
      >
        <Avatar
          sx={{
            width:   32,
            height:  32,
            bgcolor: alpha('#E8603C', 0.20),
            color:   'primary.main',
            fontSize:'0.8rem',
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {(user?.email?.[0] || 'U').toUpperCase()}
        </Avatar>
        {!mini && (
          <>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} noWrap>
                {user?.email || 'Usuário'}
              </Typography>
              <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>MVP v1.0</Typography>
            </Box>
            <Tooltip title="Sair">
              <Box
                component="button"
                onClick={signOut}
                sx={{
                  background: 'none', border: 'none', cursor: 'pointer', p: 0.75,
                  borderRadius: 2, color: 'text.secondary',
                  '&:hover': { color: 'error.main', bgcolor: alpha('#EA4335', 0.10) },
                  display: 'flex', transition: 'all 150ms',
                }}
              >
                <LogoutIcon sx={{ fontSize: 16 }} />
              </Box>
            </Tooltip>
          </>
        )}
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width:        mini ? DRAWER_WIDTH_MINI : DRAWER_WIDTH,
            boxSizing:    'border-box',
            overflowX:    'hidden',
            transition:   'width 250ms cubic-bezier(0.4,0,0.2,1)',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
}
