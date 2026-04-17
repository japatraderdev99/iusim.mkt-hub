'use client';
import { createTheme, alpha } from '@mui/material/styles';

// Iusim Brand Colors - Quiet Luxury Palette
const BRAND_IVORY = '#f5f0ea';
const BRAND_MIDNIGHT = '#0a0a0a';
const BRAND_ACCENT = '#1a1c1c';

// ── Iusim Quiet Luxury Design System ──────────────────
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-mui-color-scheme' },
  colorSchemes: {
    dark: {
      palette: {
        mode: 'dark',
        primary: {
          main:         BRAND_IVORY,
          light:        '#ffffff',
          dark:         '#e2d5ca',
          contrastText: BRAND_MIDNIGHT,
        },
        secondary: {
          main:         BRAND_ACCENT,
          light:        '#2a2a2a',
          dark:         '#0a0a0a',
          contrastText: BRAND_IVORY,
        },
        background: {
          default: BRAND_MIDNIGHT,    // Iusim Midnight
          paper:   '#131313',         // Iusim Midnight Soft
        },
        // Note: surface tokens are applied directly via sx bgcolor strings
        text: {
          primary:   BRAND_IVORY,
          secondary: 'rgba(245,240,234,0.82)',
          disabled:  'rgba(245,240,234,0.45)',
        },
        divider: 'rgba(245,240,234,0.10)',
        success: { main: '#34A853', light: '#81C995', dark: '#1E7E34' },
        warning: { main: '#FBBC04', light: '#FCE27A', dark: '#F29900' },
        error:   { main: '#EA4335', light: '#F28B82', dark: '#C5221F' },
        info:    { main: BRAND_IVORY },
        action: {
          hover:    alpha(BRAND_IVORY, 0.08),
          selected: alpha(BRAND_IVORY, 0.16),
          focus:    alpha(BRAND_IVORY, 0.12),
          active:   alpha(BRAND_IVORY, 0.20),
        },
      },
    },
  },

  // ── Iusim Typography - Quiet Luxury ─────────────────────────────────────────────────────────────
  typography: {
    fontFamily: '"Inter", system-ui, sans-serif',
    // Display - Cormorant Garamond for large statements
    h1: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 300, fontSize: '3rem', letterSpacing: '-0.02em', lineHeight: 0.9 },
    h2: { fontFamily: '"Cormorant Garamond", Georgia, serif', fontWeight: 300, fontSize: '2.25rem', letterSpacing: '-0.01em', lineHeight: 1.1 },
    h3: { fontFamily: '"Noto Serif", Georgia, serif', fontWeight: 400, fontSize: '1.75rem', letterSpacing: '-0.02em', lineHeight: 1.1 },
    h4: { fontFamily: '"Noto Serif", Georgia, serif', fontWeight: 400, fontSize: '1.5rem', letterSpacing: '-0.02em' },
    h5: { fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '1.25rem' },
    h6: { fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '1.1rem' },
    // Labels - Iusim signature micro-type
    overline: { fontSize: '0.625rem', fontWeight: 500, letterSpacing: '0.40em', textTransform: 'uppercase' as const, color: 'rgba(245,240,234,0.45)' },
    // Body - Inter Light
    body1: { fontSize: '0.9375rem', lineHeight: 1.7, fontWeight: 300 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5, fontWeight: 300 },
    caption: { fontSize: '0.75rem', lineHeight: 1.4, color: 'rgba(245,240,234,0.45)' },
    // Buttons
    button: { fontWeight: 700, letterSpacing: '0.30em', textTransform: 'uppercase' as const, fontSize: '0.625rem' },
  },

  // ── Shape (Material Design with moderate border radius) ────────────────────
  shape: { borderRadius: 8 },

  // ── Spacing ────────────────────────────────────────────────────────────────
  spacing: 8,

  // ── Component overrides ────────────────────────────────────────────────────
  components: {

    // Cards — Material Design rounded corners
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 12,
          backgroundImage: 'none',
          border: `1px solid ${t.palette.divider}`,
          backgroundColor: t.palette.background.paper,
          transition: 'border-color 200ms, box-shadow 200ms',
          '&:hover': { borderColor: alpha(BRAND_IVORY, 0.30) },
        }),
      },
    },

    MuiCardContent: {
      styleOverrides: { root: { padding: '20px 24px', '&:last-child': { paddingBottom: 24 } } },
    },

    // Paper
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: t }) => ({
          backgroundImage: 'none',
          borderRadius: 12,
          border: `1px solid ${t.palette.divider}`,
          backgroundColor: t.palette.background.paper,
        }),
      },
    },

    // Buttons — Material Design rounded
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.625rem', padding: '12px 24px', letterSpacing: '0.30em' },
        sizeSmall:  { padding: '8px 16px', fontSize: '0.8125rem' },
        sizeLarge:  { padding: '16px 32px', fontSize: '1rem' },
        contained:  { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
        outlined:   ({ theme: t }) => ({
          borderColor: t.palette.divider,
          '&:hover': { borderColor: alpha(BRAND_IVORY, 0.5), backgroundColor: alpha(BRAND_IVORY, 0.06) },
        }),
      },
    },

    // Icon Button
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },

    // Chips — Material Design rounded
    MuiChip: {
      styleOverrides: {
        root:        { borderRadius: 16, fontWeight: 500, fontSize: '0.8125rem' },
        filled:      ({ theme: t }) => ({ '&.MuiChip-colorPrimary': { backgroundColor: alpha(BRAND_IVORY, 0.18), color: BRAND_IVORY } }),
        outlined:    ({ theme: t }) => ({ borderColor: t.palette.divider }),
        sizeSmall:   { fontSize: '0.75rem', height: 24 },
      },
    },

    // Text Fields
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
            '&:hover fieldset': { borderColor: alpha(BRAND_IVORY, 0.4) },
            '&.Mui-focused fieldset': { borderColor: BRAND_IVORY },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: BRAND_IVORY },
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: { fontSize: '0.875rem' },
      },
    },

    // Select
    MuiSelect: {
      styleOverrides: {
        icon: { color: '#9AA0A6' },
      },
    },

    // List items (Navigation) — Material Design rounded
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 8,
          margin: '2px 8px',
          paddingLeft: 12,
          paddingRight: 12,
          transition: 'background-color 150ms',
          '&.Mui-selected': {
            backgroundColor: alpha(BRAND_IVORY, 0.16),
            color: BRAND_IVORY,
            '& .MuiListItemIcon-root': { color: BRAND_IVORY },
            '&:hover': { backgroundColor: alpha(BRAND_IVORY, 0.22) },
          },
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
        }),
      },
    },

    MuiListItemIcon: {
      styleOverrides: { root: { minWidth: 40, color: '#9AA0A6' } },
    },

    MuiListItemText: {
      styleOverrides: {
        primary: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.3 },
      },
    },

    // Drawer (Sidebar)
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1E1F22',
          backgroundImage: 'none',
          border: 'none',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        },
      },
    },

    // AppBar
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: '#202124',
          backgroundImage: 'none',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          color: '#E8EAED',
        },
      },
    },

    // Tabs
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          minHeight: 44,
          '&.Mui-selected': { color: BRAND_IVORY },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: BRAND_IVORY, height: 3, borderRadius: 2 },
      },
    },

    // Tooltips
    MuiTooltip: {
      defaultProps: { arrow: true, placement: 'top' },
      styleOverrides: {
        tooltip: { backgroundColor: '#3C4043', fontSize: '0.75rem', borderRadius: 8, padding: '6px 12px' },
        arrow: { color: '#3C4043' },
      },
    },

    // Snackbar
    MuiSnackbar: {
      defaultProps: { anchorOrigin: { vertical: 'bottom', horizontal: 'center' } },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12, alignItems: 'center' },
        filledSuccess: { backgroundColor: '#34A853' },
        filledError: { backgroundColor: '#EA4335' },
      },
    },

    // Dialog
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, border: '1px solid rgba(255,255,255,0.12)', backgroundImage: 'none' },
      },
    },

    // FAB
    MuiFab: {
      styleOverrides: {
        root: { borderRadius: 12, boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
      },
    },

    // Linear Progress
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 100, height: 4, backgroundColor: 'rgba(255,255,255,0.10)' },
        bar: { borderRadius: 100 },
      },
    },

    // Avatar
    MuiAvatar: {
      styleOverrides: {
        root: { width: 36, height: 36, fontSize: '0.875rem', fontWeight: 700 },
      },
    },

    // Skeleton
    MuiSkeleton: {
      defaultProps: { animation: 'wave' },
      styleOverrides: {
        root: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 8 },
        wave: {
          '&::after': { background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' },
        },
      },
    },

    // Divider
    MuiDivider: {
      styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.08)' } },
    },

    // Badge
    MuiBadge: {
      styleOverrides: {
        badge: { fontSize: '0.65rem', minWidth: 16, height: 16 },
      },
    },
  },
});
