'use client';
import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Stack, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, alpha, Tooltip, Skeleton,
  Fab, Alert,
} from '@mui/material';
import AddIcon          from '@mui/icons-material/Add';
import EditIcon         from '@mui/icons-material/Edit';
import DeleteIcon       from '@mui/icons-material/Delete';
import FilterListIcon   from '@mui/icons-material/FilterList';
import CampaignIcon     from '@mui/icons-material/Campaign';
import { useAuth } from '@/contexts/AuthContext';
import type { Campaign } from '@/types';

// Mock data para desenvolvimento
const mockCampaigns: Campaign[] = [
  {
    id: '1',
    name: 'Campanha de Lançamento Q2',
    objective: 'Aumentar awareness da marca em 40%',
    status: 'active',
    workspace_id: 'mock',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2', 
    name: 'Promoção Black Friday',
    objective: 'Gerar 500 leads qualificados',
    status: 'draft',
    workspace_id: 'mock',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft:     { label: 'Rascunho',  color: '#9AA0A6' },
  review:    { label: 'Revisão',   color: '#FBBC04' },
  approved:  { label: 'Aprovado',  color: '#00A7B5' },
  active:    { label: 'Ativo',     color: '#E8603C' },
  paused:    { label: 'Pausado',   color: '#9AA0A6' },
  published: { label: 'Publicado', color: '#34A853' },
};

export default function CampanhasPage() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [open,      setOpen]      = useState(false);
  const [editing,   setEditing]   = useState<Campaign | null>(null);
  const [form,      setForm]      = useState({ name: '', objective: '', status: 'draft' as Campaign['status'] });

  const load = async () => {
    if (!user) return;
    try {
      // Simula carregamento
      await new Promise(resolve => setTimeout(resolve, 500));
      setCampaigns(mockCampaigns);
    } catch (err) {
      setError('Erro ao carregar campanhas');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]); // eslint-disable-line

  const openNew = () => { setEditing(null); setForm({ name: '', objective: '', status: 'draft' }); setOpen(true); };
  const openEdit = (c: Campaign) => { setEditing(c); setForm({ name: c.name, objective: c.objective || '', status: c.status }); setOpen(true); };

  const save = async () => {
    if (!user || !form.name.trim()) return;
    
    try {
      if (editing) {
        // Simula update
        const updatedCampaigns = campaigns.map(c => 
          c.id === editing.id 
            ? { ...c, ...form, updated_at: new Date().toISOString() }
            : c
        );
        setCampaigns(updatedCampaigns);
      } else {
        // Simula insert
        const newCampaign: Campaign = {
          id: Date.now().toString(),
          ...form,
          workspace_id: user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setCampaigns([...campaigns, newCampaign]);
      }
      setOpen(false);
    } catch (err) {
      setError('Erro ao salvar campanha');
    }
  };

  const remove = async (id: string) => {
    try {
      // Simula delete
      setCampaigns(campaigns.filter(c => c.id !== id));
    } catch (err) {
      setError('Erro ao excluir campanha');
    }
  };

  const counts = Object.entries(STATUS_CONFIG).map(([k, v]) => ({
    ...v, status: k, count: campaigns.filter((c) => c.status === k).length,
  }));

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1200, mx: 'auto', position: 'relative' }}>

      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, textTransform: 'uppercase' }}>
            Campanhas
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {campaigns.length} campanha{campaigns.length !== 1 ? 's' : ''} cadastrada{campaigns.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}
          sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>
          Nova Campanha
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Status summary cards */}
      <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', mb: 3, pb: 1 }}>
        {counts.filter((c) => c.count > 0 || c.status === 'active').map((c) => (
          <Card key={c.status} sx={{ flexShrink: 0, minWidth: 120 }}>
            <CardContent sx={{ p: '14px 18px !important', textAlign: 'center' }}>
              <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 900, fontSize: '1.75rem', color: c.color, lineHeight: 1 }}>
                {c.count}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{c.label}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Campanha</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Objetivo</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Criada</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && [1, 2, 3].map((i) => (
                <TableRow key={i}>
                  {[1, 2, 3, 4, 5].map((j) => (
                    <TableCell key={j}><Skeleton height={20} /></TableCell>
                  ))}
                </TableRow>
              ))}
              {!loading && campaigns.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} sx={{ textAlign: 'center', py: 8 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <CampaignIcon sx={{ fontSize: 48, color: alpha('#E8603C', 0.3) }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Nenhuma campanha ainda. Crie a primeira!
                      </Typography>
                      <Button variant="outlined" startIcon={<AddIcon />} onClick={openNew} size="small">
                        Nova Campanha
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
              {campaigns.map((c) => {
                const sc = STATUS_CONFIG[c.status];
                return (
                  <TableRow key={c.id} hover sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                    <TableCell>
                      <Typography sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700, fontSize: '0.875rem' }}>
                        {c.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {c.objective || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={sc.label}
                        size="small"
                        sx={{ bgcolor: alpha(sc.color, 0.14), color: sc.color, fontWeight: 600, height: 24, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {new Date(c.created_at).toLocaleDateString('pt-BR')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => openEdit(c)}>
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir">
                          <IconButton size="small" onClick={() => remove(c.id)} sx={{ '&:hover': { color: 'error.main' } }}>
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>
          {editing ? 'Editar Campanha' : 'Nova Campanha'}
        </DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Stack spacing={2.5}>
            <TextField
              label="Nome da Campanha" value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              fullWidth required autoFocus
            />
            <TextField
              label="Objetivo" value={form.objective}
              onChange={(e) => setForm((p) => ({ ...p, objective: e.target.value }))}
              fullWidth multiline rows={2}
              placeholder="Ex: Aumentar leads qualificados em 30% via Instagram"
            />
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={form.status} label="Status"
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as Campaign['status'] }))}>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <MenuItem key={k} value={k}>{v.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={save} disabled={!form.name.trim()}
            sx={{ fontFamily: '"Montserrat",sans-serif', fontWeight: 700 }}>
            {editing ? 'Salvar' : 'Criar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
