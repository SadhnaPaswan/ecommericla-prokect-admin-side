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
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SearchIcon from '@mui/icons-material/Search';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatCurrency } from '../utils/formatters';

const EMPTY_COUPON = {
  code: '',
  title: '',
  discountPercent: '15',
  minOrderValue: '299',
  maxDiscount: '120',
  expiryDate: '2027-01-31',
  status: 'Active',
};

const Coupons = () => {
  const { coupons, addCoupon, updateCoupon, deleteCoupon, toggleCouponStatus, showToast } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 3 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [coupons, search, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_COUPON);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      title: coupon.title,
      discountPercent: String(coupon.discountPercent),
      minOrderValue: String(coupon.minOrderValue),
      maxDiscount: String(coupon.maxDiscount),
      expiryDate: coupon.expiryDate,
      status: coupon.status,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.code.trim() || form.code.trim().length < 4) {
      next.code = 'Coupon code must be at least 4 characters';
    }
    if (!form.title.trim()) next.title = 'Campaign title is required';
    const pct = Number(form.discountPercent);
    if (!pct || pct < 1 || pct > 80) next.discountPercent = 'Discount must be between 1% and 80%';
    if (form.minOrderValue === '' || Number(form.minOrderValue) < 0) {
      next.minOrderValue = 'Minimum order value cannot be negative';
    }
    if (!form.expiryDate) next.expiryDate = 'Expiry date is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      discountPercent: Number(form.discountPercent),
      minOrderValue: Number(form.minOrderValue),
      maxDiscount: Number(form.maxDiscount || 150),
      expiryDate: form.expiryDate,
      status: form.status,
    };
    if (editingId) {
      updateCoupon(editingId, payload);
    } else {
      addCoupon(payload);
    }
    setDialogOpen(false);
  };

  const columns = [
    {
      field: 'code',
      headerName: 'Coupon Code',
      width: 175,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Chip
            label={params.value}
            size="small"
            sx={{
              bgcolor: '#FDF2F2',
              color: '#800000',
              border: '1px dashed #800000',
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}
          />
          <Tooltip title="Copy Code">
            <IconButton
              size="small"
              onClick={() => {
                navigator.clipboard?.writeText(params.value);
                showToast(`Copied code ${params.value}`, 'info');
              }}
            >
              <ContentCopyRoundedIcon sx={{ fontSize: 15, color: '#6B6262' }} />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
    {
      field: 'title',
      headerName: 'Campaign Name',
      flex: 1.2,
      minWidth: 190,
    },
    {
      field: 'discountPercent',
      headerName: 'Discount',
      width: 110,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 800, color: '#5C001F' }}>
          {params.value}% OFF
        </Typography>
      ),
    },
    {
      field: 'minOrderValue',
      headerName: 'Min Order',
      width: 120,
      renderCell: (params) => formatCurrency(params.value),
    },
    {
      field: 'maxDiscount',
      headerName: 'Max Cap',
      width: 110,
      renderCell: (params) => formatCurrency(params.value),
    },
    {
      field: 'expiryDate',
      headerName: 'Expiry Date',
      width: 125,
    },
    {
      field: 'usageCount',
      headerName: 'Redemptions',
      width: 115,
      renderCell: (params) => `${params.value} uses`,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Switch
            size="small"
            checked={params.value === 'Active'}
            onChange={() => toggleCouponStatus(params.row.id)}
          />
          <StatusChip status={params.value} />
        </Box>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 105,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit Coupon">
            <IconButton size="small" onClick={() => openEdit(params.row)} sx={{ color: '#800000' }}>
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Coupon">
            <IconButton size="small" onClick={() => setDeleteTarget(params.row)} sx={{ color: '#991B1B' }}>
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Coupons & Discounts"
        subtitle="Create promo codes, minimum order rules, and expiry dates."
        breadcrumbs={[{ label: 'Coupons & Discounts' }]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Create Coupon
          </Button>
        }
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search coupon code or campaign..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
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
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', sm: 150 } }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>

          <Box sx={{ height: 320, width: '100%' }}>
            <DataGrid
              rows={filteredCoupons}
              columns={columns}
              rowHeight={60}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[3, 5, 10]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          {editingId ? 'Edit Promo Coupon' : 'Create New Promo Coupon'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="Coupon Code *"
                placeholder="e.g. MAROON20"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                error={Boolean(errors.code)}
                helperText={errors.code}
              />
              <TextField
                fullWidth
                size="small"
                label="Campaign Title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Discount (%) *"
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                error={Boolean(errors.discountPercent)}
                helperText={errors.discountPercent}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Min Order (₹) *"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                error={Boolean(errors.minOrderValue)}
                helperText={errors.minOrderValue}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Max Discount (₹)"
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Expiry Date *"
                InputLabelProps={{ shrink: true }}
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                error={Boolean(errors.expiryDate)}
                helperText={errors.expiryDate}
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
            {editingId ? 'Update Coupon' : 'Publish Coupon'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Coupon"
        message={`Delete promo code "${deleteTarget?.code}"? Customers will no longer be able to apply it.`}
        confirmText="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteCoupon(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default Coupons;
