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
  Chip,
  Stack,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SearchIcon from '@mui/icons-material/Search';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import ConfirmDialog from '../components/common/ConfirmDialog';

const EMPTY_SUB = {
  name: '',
  categoryId: '',
  description: '',
  image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80',
  status: 'Active',
};

const Subcategories = () => {
  const {
    categories,
    subcategories,
    products,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SUB);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  const rows = useMemo(() => {
    return subcategories
      .map((sub) => ({
        ...sub,
        parentCategory: categoryMap[sub.categoryId] || 'Unassigned',
        productCount: products.filter((p) => p.subcategoryId === sub.id).length,
      }))
      .filter((sub) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          sub.name.toLowerCase().includes(q) ||
          sub.parentCategory.toLowerCase().includes(q);
        const matchesCat = categoryFilter === 'all' || sub.categoryId === categoryFilter;
        return matchesSearch && matchesCat;
      });
  }, [subcategories, categoryMap, products, search, categoryFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SUB, categoryId: categories[0]?.id || '' });
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (sub) => {
    setEditingId(sub.id);
    setForm({
      name: sub.name,
      categoryId: sub.categoryId,
      description: sub.description || '',
      image: sub.image || '',
      status: sub.status,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Subcategory name is required';
    if (!form.categoryId) next.categoryId = 'Parent category is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      image: form.image.trim(),
      status: form.status,
    };
    if (editingId) {
      updateSubcategory(editingId, payload);
    } else {
      addSubcategory(payload);
    }
    setDialogOpen(false);
  };

  const columns = [
    {
      field: 'name',
      headerName: 'Subcategory',
      flex: 1.2,
      minWidth: 220,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={42} height={42} />
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {params.row.name}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'parentCategory',
      headerName: 'Parent Category',
      flex: 1,
      minWidth: 180,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{ bgcolor: '#FDF2F2', color: '#5C001F', fontWeight: 600 }}
        />
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1.4,
      minWidth: 230,
    },
    {
      field: 'productCount',
      headerName: 'Products',
      width: 110,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#800000' }}>
          {params.value} SKUs
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 110,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 110,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit Subcategory">
            <IconButton size="small" onClick={() => openEdit(params.row)} sx={{ color: '#800000' }}>
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Subcategory">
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
        title="Subcategories"
        subtitle="Manage subcategories linked to parent categories."
        breadcrumbs={[
          { label: 'Categories', to: '/categories' },
          { label: 'Subcategories' },
        ]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add Subcategory
          </Button>
        }
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search subcategories..."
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
              label="Parent Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', sm: 200 } }}
            >
              <MenuItem value="all">All Parent Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Box sx={{ height: 430, width: '100%' }}>
            <DataGrid
              rows={rows}
              columns={columns}
              rowHeight={62}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[5, 8, 15]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          {editingId ? 'Edit Subcategory' : 'Add Subcategory'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
              <GroceryImage src={form.image} alt={form.name || 'Sub'} width={60} height={60} />
              <TextField
                fullWidth
                size="small"
                label="Thumbnail URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </Box>
            <TextField
              fullWidth
              size="small"
              label="Subcategory Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />
            <TextField
              select
              fullWidth
              size="small"
              label="Parent Category *"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              error={Boolean(errors.categoryId)}
              helperText={errors.categoryId}
            >
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained">
            {editingId ? 'Save Changes' : 'Add Subcategory'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Subcategory"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteSubcategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default Subcategories;
