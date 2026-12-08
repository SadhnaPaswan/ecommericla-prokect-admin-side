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
  Avatar,
  Stack,
  Chip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SearchIcon from '@mui/icons-material/Search';
import StarRoundedIcon from '@mui/icons-material/StarRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import ConfirmDialog from '../components/common/ConfirmDialog';

const EMPTY_PARTNER = {
  name: '',
  mobile: '',
  vehicleType: 'Electric Scooter',
  vehicleNumber: '',
  zone: 'Indiranagar Hub',
  deliveryStatus: 'Available',
  isActive: true,
};

const DeliveryPartners = () => {
  const {
    deliveryPartners,
    orders,
    addPartner,
    updatePartner,
    deletePartner,
    togglePartnerActive,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PARTNER);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 4 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const enrichedPartners = useMemo(() => {
    return deliveryPartners
      .map((dp) => {
        const liveAssigned = orders.filter(
          (o) =>
            o.deliveryPartnerId === dp.id &&
            ['New', 'Processing', 'Out for Delivery'].includes(o.status)
        ).length;
        return {
          ...dp,
          assignedOrders: liveAssigned || dp.assignedOrders,
        };
      })
      .filter((dp) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          dp.name.toLowerCase().includes(q) ||
          dp.mobile.toLowerCase().includes(q) ||
          dp.zone.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || dp.deliveryStatus === statusFilter;
        return matchesSearch && matchesStatus;
      });
  }, [deliveryPartners, orders, search, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PARTNER);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (partner) => {
    setEditingId(partner.id);
    setForm({
      name: partner.name,
      mobile: partner.mobile,
      vehicleType: partner.vehicleType,
      vehicleNumber: partner.vehicleNumber,
      zone: partner.zone,
      deliveryStatus: partner.deliveryStatus,
      isActive: partner.isActive,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Partner name is required';
    if (!form.mobile.trim() || form.mobile.replace(/\D/g, '').length < 10) {
      next.mobile = 'Valid 10-digit mobile number required';
    }
    if (!form.vehicleNumber.trim()) next.vehicleNumber = 'Vehicle registration required';
    if (!form.zone.trim()) next.zone = 'Assigned dark store hub required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editingId) {
      updatePartner(editingId, form);
    } else {
      addPartner(form);
    }
    setDialogOpen(false);
  };

  const columns = [
    {
      field: 'name',
      headerName: 'Partner',
      flex: 1.2,
      minWidth: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: '#5C001F', fontSize: '0.8rem', fontWeight: 700 }}>
            {params.row.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </Avatar>
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
              {params.row.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6B6262', lineHeight: 1.3, mt: 0.15 }} noWrap>
              {params.row.mobile}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'zone',
      headerName: 'Hub & Vehicle',
      flex: 1.1,
      minWidth: 190,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {params.row.zone}
          </Typography>
          <Typography variant="caption" sx={{ color: '#6B6262' }}>
            {params.row.vehicleType} • {params.row.vehicleNumber}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'assignedOrders',
      headerName: 'Assigned',
      width: 105,
      renderCell: (params) => (
        <Chip
          label={`${params.value} orders`}
          size="small"
          sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 700 }}
        />
      ),
    },
    {
      field: 'rating',
      headerName: 'Rating',
      width: 95,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
          <StarRoundedIcon sx={{ fontSize: 17, color: '#B45309' }} />
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'deliveryStatus',
      headerName: 'Delivery Status',
      width: 140,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'isActive',
      headerName: 'Active',
      width: 95,
      renderCell: (params) => (
        <Switch
          size="small"
          checked={Boolean(params.value)}
          onChange={() => togglePartnerActive(params.row.id)}
          color="primary"
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 110,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit Partner">
            <IconButton size="small" onClick={() => openEdit(params.row)} sx={{ color: '#800000' }}>
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove Partner">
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
        title="Delivery Partners"
        subtitle="Manage riders, zone assignments, and availability."
        breadcrumbs={[{ label: 'Delivery Partners' }]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add Delivery Partner
          </Button>
        }
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search rider name, mobile, or hub..."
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
              label="Delivery Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', sm: 175 } }}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="Available">Available</MenuItem>
              <MenuItem value="On Delivery">On Delivery</MenuItem>
              <MenuItem value="Offline">Offline</MenuItem>
            </TextField>
          </Stack>

          <Box sx={{ height: 380, width: '100%' }}>
            <DataGrid
              rows={enrichedPartners}
              columns={columns}
              rowHeight={64}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[4, 8, 12]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          {editingId ? 'Edit Delivery Partner' : 'Onboard Delivery Partner'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={Boolean(errors.name)}
                helperText={errors.name}
              />
              <TextField
                fullWidth
                size="small"
                label="Mobile Number *"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                error={Boolean(errors.mobile)}
                helperText={errors.mobile}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Vehicle Type"
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
              >
                <MenuItem value="Electric Scooter">Electric Scooter</MenuItem>
                <MenuItem value="Motorcycle">Motorcycle</MenuItem>
                <MenuItem value="E-Cycle Cargo">E-Cycle Cargo</MenuItem>
              </TextField>
              <TextField
                fullWidth
                size="small"
                label="Vehicle Number *"
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
                error={Boolean(errors.vehicleNumber)}
                helperText={errors.vehicleNumber}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="Assigned Hub / Zone *"
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                error={Boolean(errors.zone)}
                helperText={errors.zone}
              />
              <TextField
                select
                fullWidth
                size="small"
                label="Delivery Status"
                value={form.deliveryStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryStatus: e.target.value,
                    isActive: e.target.value !== 'Offline',
                  })
                }
              >
                <MenuItem value="Available">Available</MenuItem>
                <MenuItem value="On Delivery">On Delivery</MenuItem>
                <MenuItem value="Offline">Offline</MenuItem>
              </TextField>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained">
            {editingId ? 'Save Changes' : 'Onboard Partner'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Delivery Partner"
        message={`Remove "${deleteTarget?.name}" from the active delivery fleet?`}
        confirmText="Remove"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deletePartner(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default DeliveryPartners;
