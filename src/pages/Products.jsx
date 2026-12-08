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
import FilterAltOffRoundedIcon from '@mui/icons-material/FilterAltOffRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatCurrency, getDiscountedPrice, getStockStatus } from '../utils/formatters';

const PRESET_PRODUCT_IMAGES = [
  {
    label: 'Fresh Produce',
    url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=300&q=80',
  },
  {
    label: 'Dairy & Milk',
    url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80',
  },
  {
    label: 'Snacks',
    url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=300&q=80',
  },
  {
    label: 'Beverages',
    url: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=300&q=80',
  },
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  categoryId: '',
  subcategoryId: '',
  unit: '500 g',
  price: '',
  discount: '0',
  stock: '',
  reorderLevel: '15',
  status: 'Active',
  image: PRESET_PRODUCT_IMAGES[0].url,
};

const Products = () => {
  const {
    products,
    categories,
    subcategories,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 6 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  const filteredSubcategories = useMemo(() => {
    if (!form.categoryId) return subcategories;
    return subcategories.filter((s) => s.categoryId === form.categoryId);
  }, [subcategories, form.categoryId]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (categoryMap[p.categoryId] || '').toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || p.categoryId === categoryFilter;
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const stockState = getStockStatus(p.stock, p.reorderLevel);
      const matchesStock = stockFilter === 'all' || stockState === stockFilter;
      return matchesSearch && matchesCategory && matchesStatus && matchesStock;
    });
  }, [products, search, categoryFilter, statusFilter, stockFilter, categoryMap]);

  const openAddDialog = () => {
    const firstCat = categories[0]?.id || '';
    const firstSub = subcategories.find((s) => s.categoryId === firstCat)?.id || '';
    setEditingId(null);
    setForm({ ...EMPTY_FORM, categoryId: firstCat, subcategoryId: firstSub });
    setErrors({});
    setDialogOpen(true);
  };

  const openEditDialog = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId || '',
      unit: product.unit,
      price: String(product.price),
      discount: String(product.discount),
      stock: String(product.stock),
      reorderLevel: String(product.reorderLevel ?? 15),
      status: product.status,
      image: product.image || '',
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required';
    if (!form.sku.trim()) next.sku = 'SKU code is required';
    if (!form.categoryId) next.categoryId = 'Select a category';
    if (!form.unit.trim()) next.unit = 'Pack size / unit is required';
    if (form.price === '' || Number(form.price) <= 0) next.price = 'Enter a valid price > 0';
    if (form.discount === '' || Number(form.discount) < 0 || Number(form.discount) > 90) {
      next.discount = 'Discount must be between 0% and 90%';
    }
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'Stock cannot be negative';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId,
      unit: form.unit.trim(),
      price: Number(form.price),
      discount: Number(form.discount),
      stock: Number(form.stock),
      reorderLevel: Number(form.reorderLevel || 15),
      status: form.status,
      image: form.image.trim(),
    };
    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setDialogOpen(false);
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setStockFilter('all');
    resetPage();
  };

  const columns = [
    {
      field: 'name',
      headerName: 'Product',
      flex: 1.5,
      minWidth: 250,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={44} height={44} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#252525' }} noWrap>
              {params.row.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6B6262' }}>
              {params.row.sku} • {params.row.unit}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'categoryId',
      headerName: 'Category',
      flex: 0.9,
      minWidth: 155,
      valueGetter: (value) => categoryMap[value] || 'Uncategorized',
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 130,
      renderCell: (params) => {
        const finalPrice = getDiscountedPrice(params.row.price, params.row.discount);
        return (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#5C001F' }}>
              {formatCurrency(finalPrice)}
            </Typography>
            {params.row.discount > 0 && (
              <Typography
                variant="caption"
                sx={{ color: '#9CA3AF', textDecoration: 'line-through' }}
              >
                {formatCurrency(params.row.price)}
              </Typography>
            )}
          </Box>
        );
      },
    },
    {
      field: 'discount',
      headerName: 'Discount',
      width: 100,
      renderCell: (params) =>
        params.value > 0 ? (
          <Chip
            label={`${params.value}% OFF`}
            size="small"
            sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 700, fontSize: '0.72rem' }}
          />
        ) : (
          <Typography variant="caption" sx={{ color: '#9CA3AF' }}>
            —
          </Typography>
        ),
    },
    {
      field: 'stock',
      headerName: 'Stock',
      width: 145,
      renderCell: (params) => {
        const stockState = getStockStatus(params.value, params.row.reorderLevel);
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 28 }}>
              {params.value}
            </Typography>
            <StatusChip status={stockState} />
          </Box>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 105,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 110,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Edit Product">
            <IconButton
              size="small"
              onClick={() => openEditDialog(params.row)}
              sx={{ color: '#800000', '&:hover': { bgcolor: '#FDF2F2' } }}
            >
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Product">
            <IconButton
              size="small"
              onClick={() => setDeleteTarget(params.row)}
              sx={{ color: '#991B1B', '&:hover': { bgcolor: '#FEE2E2' } }}
            >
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
        title="Products"
        subtitle={`${products.length} products across ${categories.length} categories.`}
        breadcrumbs={[{ label: 'Products' }]}
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAddDialog}>
            Add Product
          </Button>
        }
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          {/* Filters Toolbar */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ mb: 2.5 }}
            alignItems={{ md: 'center' }}
          >
            <TextField
              size="small"
              placeholder="Search by name, SKU, or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              sx={{ flex: 1, minWidth: { xs: '100%', md: 220 } }}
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
              label="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', md: 175 } }}
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Stock State"
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', md: 145 } }}
            >
              <MenuItem value="all">All Stock</MenuItem>
              <MenuItem value="In Stock">In Stock</MenuItem>
              <MenuItem value="Low Stock">Low Stock</MenuItem>
              <MenuItem value="Out of Stock">Out of Stock</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', md: 130 } }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>

            {(search || categoryFilter !== 'all' || statusFilter !== 'all' || stockFilter !== 'all') && (
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<FilterAltOffRoundedIcon />}
                onClick={resetFilters}
                sx={{ borderColor: '#EAEAEA' }}
              >
                Reset
              </Button>
            )}
          </Stack>

          <Box sx={{ height: 500, width: '100%' }}>
            <DataGrid
              rows={filteredProducts}
              columns={columns}
              rowHeight={64}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[6, 10, 18]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      {/* Add / Edit Product Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          {editingId ? 'Edit Grocery Product' : 'Add New Grocery Product'}
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
              <GroceryImage src={form.image} alt={form.name || 'Preview'} width={68} height={68} />
              <Box sx={{ flex: 1, width: '100%' }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Product Image URL"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
                <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75, flexWrap: 'wrap' }}>
                  {PRESET_PRODUCT_IMAGES.map((preset) => (
                    <Chip
                      key={preset.label}
                      label={preset.label}
                      size="small"
                      clickable
                      onClick={() => setForm({ ...form, image: preset.url })}
                      sx={{
                        fontSize: '0.7rem',
                        bgcolor: form.image === preset.url ? '#800000' : '#FAF7F7',
                        color: form.image === preset.url ? '#FFFFFF' : '#5C001F',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            </Box>

            <TextField
              fullWidth
              size="small"
              label="Product Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="SKU Code *"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                error={Boolean(errors.sku)}
                helperText={errors.sku}
              />
              <TextField
                fullWidth
                size="small"
                label="Pack Size / Unit *"
                placeholder="e.g. 500 g, 1 Litre"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                error={Boolean(errors.unit)}
                helperText={errors.unit}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Category *"
                value={form.categoryId}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  const nextSub = subcategories.find((s) => s.categoryId === nextCat)?.id || '';
                  setForm({ ...form, categoryId: nextCat, subcategoryId: nextSub });
                }}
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
                select
                fullWidth
                size="small"
                label="Subcategory"
                value={form.subcategoryId}
                onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })}
              >
                <MenuItem value="">None</MenuItem>
                {filteredSubcategories.map((sub) => (
                  <MenuItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="MRP Price (₹) *"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                error={Boolean(errors.price)}
                helperText={errors.price}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Discount (%)"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                error={Boolean(errors.discount)}
                helperText={errors.discount}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Stock Qty *"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                error={Boolean(errors.stock)}
                helperText={errors.stock}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Reorder Threshold"
                value={form.reorderLevel}
                onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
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
          <Button onClick={handleSubmit} variant="contained">
            {editingId ? 'Save Changes' : 'Create Product'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.sku}) from the catalog?`}
        confirmText="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </Box>
  );
};

export default Products;
