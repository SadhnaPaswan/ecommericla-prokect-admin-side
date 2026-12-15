import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Switch,
  Chip,
  Stack,
  TablePagination,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SearchIcon from '@mui/icons-material/Search';
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import ImageDropzone from '../components/common/ImageDropzone';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatNumber } from '../utils/formatters';

const PRESET_BANNERS = [
  {
    label: 'Fresh Harvest',
    url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Bakery & Dairy',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Snacks & Drinks',
    url: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80',
  },
];

const EMPTY_BANNER = {
  title: '',
  subtitle: '',
  placement: 'Home Hero Carousel',
  targetCategory: 'Fruits & Vegetables',
  priority: 1,
  status: 'Active',
  image: PRESET_BANNERS[0].url,
};

const Banners = () => {
  const {
    banners,
    categories,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBannerStatus,
    reorderBanners,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(4);
  const [draggedBannerId, setDraggedBannerId] = useState(null);
  const [dragOverBannerId, setDragOverBannerId] = useState(null);

  const filteredBanners = useMemo(() => {
    return [...banners]
      .sort((a, b) => a.priority - b.priority)
      .filter((b) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.placement.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
        return matchesSearch && matchesStatus;
      });
  }, [banners, search, statusFilter]);

  const paginatedBanners = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredBanners.slice(start, start + rowsPerPage);
  }, [filteredBanners, page, rowsPerPage]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BANNER, priority: banners.length + 1 });
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (banner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      placement: banner.placement,
      targetCategory: banner.targetCategory,
      priority: banner.priority,
      status: banner.status,
      image: banner.image,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Banner headline is required';
    if (!form.subtitle.trim()) next.subtitle = 'Subtitle copy is required';
    if (!form.image.trim()) next.image = 'Banner image URL is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      placement: form.placement,
      targetCategory: form.targetCategory,
      priority: Number(form.priority || 1),
      status: form.status,
      image: form.image.trim(),
    };
    if (editingId) {
      updateBanner(editingId, payload);
    } else {
      addBanner(payload);
    }
    setDialogOpen(false);
  };

  return (
    <Box>
      <PageHeader
        title="Banners"
        subtitle="Manage promotional banners and display order."
        breadcrumbs={[{ label: 'Banner Management' }]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add Banner
          </Button>
        }
      />

      <Card className="admin-card" sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              size="small"
              placeholder="Search banners by headline or placement..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              sx={{ flex: 1 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: '#8C7E7E' }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ minWidth: { xs: '100%', sm: 160 } }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </CardContent>
      </Card>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 2.25,
        }}
      >
        {paginatedBanners.map((banner) => (
          <Card
            key={banner.id}
            draggable
            onDragStart={() => setDraggedBannerId(banner.id)}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverBannerId !== banner.id) setDragOverBannerId(banner.id);
            }}
            onDragLeave={() => {
              if (dragOverBannerId === banner.id) setDragOverBannerId(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              reorderBanners(draggedBannerId, banner.id);
              setDraggedBannerId(null);
              setDragOverBannerId(null);
            }}
            onDragEnd={() => {
              setDraggedBannerId(null);
              setDragOverBannerId(null);
            }}
            className="admin-card admin-card-hover"
            sx={{
              cursor: 'grab',
              opacity: draggedBannerId === banner.id ? 0.6 : 1,
              borderColor: dragOverBannerId === banner.id ? '#800000' : undefined,
              borderStyle: dragOverBannerId === banner.id ? 'dashed' : 'solid',
            }}
          >
            <Box sx={{ p: 2, pb: 0 }}>
              <GroceryImage
                src={banner.image}
                alt={banner.title}
                width="100%"
                height={180}
                borderRadius="8px"
                className="banner-preview-img"
              />
            </Box>

            <CardContent sx={{ p: 2.25 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <DragIndicatorOutlinedIcon sx={{ fontSize: 18, color: '#8C7E7E' }} />
                  <Chip
                    label={`Slot #${banner.priority}`}
                    size="small"
                    sx={{ bgcolor: '#FAF7F7', border: '1px solid #EAEAEA', color: '#5C001F', fontWeight: 700 }}
                  />
                  <StatusChip status={banner.status} />
                </Box>
                <Switch
                  size="small"
                  checked={banner.status === 'Active'}
                  onChange={() => toggleBannerStatus(banner.id)}
                  color="primary"
                />
              </Box>

              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {banner.title}
              </Typography>
              <Typography variant="body2" sx={{ color: '#6B6262', mt: 0.25, fontSize: '0.84rem' }}>
                {banner.subtitle}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1,
                  mt: 2,
                  pt: 1.5,
                  borderTop: '1px solid #F2EFEF',
                }}
              >
                <Typography variant="caption" sx={{ color: '#6B6262', fontWeight: 500 }}>
                  {banner.placement} · <strong className="tabular-nums">{formatNumber(banner.clicks)}</strong> clicks
                </Typography>

                <Box sx={{ display: 'flex', gap: 0.75 }}>
                  <Tooltip title="Edit Banner">
                    <IconButton size="small" onClick={() => openEdit(banner)} sx={{ color: '#800000' }}>
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Banner">
                    <IconButton size="small" onClick={() => setDeleteTarget(banner)} sx={{ color: '#991B1B' }}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Card className="admin-card" sx={{ mt: 2.5 }}>
        <TablePagination
          component="div"
          count={filteredBanners.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[2, 4, 6]}
          showFirstButton
          showLastButton
        />
      </Card>

      {/* Add / Edit Banner Dialog with Live Preview */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          {editingId ? 'Edit Storefront Banner' : 'Add Promotional Banner'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <ImageDropzone
              value={form.image}
              onChange={(nextUrl) => setForm({ ...form, image: nextUrl })}
              label="Banner Image URL *"
              previewAlt={form.title || 'Banner Preview'}
              presets={PRESET_BANNERS}
              fullWidthPreview
            />
            {errors.image && (
              <Typography variant="caption" sx={{ color: '#B91C1C', mt: -1 }}>
                {errors.image}
              </Typography>
            )}

            <TextField
              fullWidth
              size="small"
              label="Headline Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />

            <TextField
              fullWidth
              size="small"
              label="Subtitle / Offer Tagline *"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              error={Boolean(errors.subtitle)}
              helperText={errors.subtitle}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Placement"
                value={form.placement}
                onChange={(e) => setForm({ ...form, placement: e.target.value })}
              >
                <MenuItem value="Home Hero Carousel">Home Hero Carousel</MenuItem>
                <MenuItem value="Mid-Page Promo Strip">Mid-Page Promo Strip</MenuItem>
                <MenuItem value="Category Top Banner">Category Top Banner</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="Target Category"
                value={form.targetCategory}
                onChange={(e) => setForm({ ...form, targetCategory: e.target.value })}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.name}>
                    {cat.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Display Priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              />
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained">
            {editingId ? 'Save Banner' : 'Publish Banner'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Banner"
        message={`Remove "${deleteTarget?.title}" from storefront placements?`}
        confirmText="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteBanner(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default Banners;
