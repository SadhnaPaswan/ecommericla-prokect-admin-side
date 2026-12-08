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

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=400&q=80',
  status: 'Active',
  displayOrder: 1,
};

const Categories = () => {
  const {
    categories,
    subcategories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enrichedCategories = useMemo(() => {
    return categories
      .map((cat) => ({
        ...cat,
        productCount: products.filter((p) => p.categoryId === cat.id).length,
        subcategoryCount: subcategories.filter((s) => s.categoryId === cat.id).length,
      }))
      .filter((cat) => {
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          cat.name.toLowerCase().includes(q) ||
          cat.description.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || cat.status === statusFilter;
        return matchesSearch && matchesStatus;
      });
  }, [categories, products, subcategories, search, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_CATEGORY, displayOrder: categories.length + 1 });
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image || '',
      status: cat.status,
      displayOrder: cat.displayOrder || 1,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Category name is required';
    if (!form.description.trim()) next.description = 'Short description is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      status: form.status,
      displayOrder: Number(form.displayOrder || 1),
    };
    if (editingId) {
      updateCategory(editingId, payload);
    } else {
      addCategory(payload);
    }
    setDialogOpen(false);
  };

  const columns = [
    {
      field: 'displayOrder',
      headerName: '#',
      width: 65,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#6B6262' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'name',
      headerName: 'Category',
      flex: 1.2,
      minWidth: 230,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={44} height={44} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
              {params.row.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6B6262' }}>
              /{params.row.slug}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1.5,
      minWidth: 250,
    },
    {
      field: 'subcategoryCount',
      headerName: 'Subcategories',
      width: 125,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {params.value} linked
        </Typography>
      ),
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
          <Tooltip title="Edit Category">
            <IconButton size="small" onClick={() => openEdit(params.row)} sx={{ color: '#800000' }}>
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Category">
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
        title="Categories"
        subtitle="Manage product categories and storefront display order."
        breadcrumbs={[{ label: 'Categories' }]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add Category
          </Button>
        }
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search categories..."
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

          <Box sx={{ height: 440, width: '100%' }}>
            <DataGrid
              rows={enrichedCategories}
              columns={columns}
              rowHeight={64}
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
          {editingId ? 'Edit Category' : 'Create New Category'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
              <GroceryImage src={form.image} alt={form.name || 'Category'} width={64} height={64} />
              <TextField
                fullWidth
                size="small"
                label="Category Image URL"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </Box>
            <TextField
              fullWidth
              size="small"
              label="Category Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              label="Description *"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              error={Boolean(errors.description)}
              helperText={errors.description}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Display Priority"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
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
            {editingId ? 'Update Category' : 'Add Category'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Existing products in this category will remain in the catalog.`}
        confirmText="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default Categories;
