import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  TextField,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Stack,
  Chip,
  LinearProgress,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import Code128Barcode from '../components/common/Code128Barcode';
import { getStockStatus } from '../utils/formatters';
import { sanitizeCode128Input, isValidCode128 } from '../utils/barcode';

const Inventory = () => {
  const { products, categories, updateProductStock, showToast } = useAdmin();

  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [stockQty, setStockQty] = useState('');
  const [reorderLevel, setReorderLevel] = useState('');
  const [error, setError] = useState('');
  const [scanOpen, setScanOpen] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [scanError, setScanError] = useState('');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 6 });
  const [hoveredCard, setHoveredCard] = useState(null);
  const activeCard = hoveredCard || tab;

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  const inventoryStats = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    let totalUnits = 0;

    products.forEach((p) => {
      totalUnits += p.stock;
      const status = getStockStatus(p.stock, p.reorderLevel);
      if (status === 'In Stock') inStock += 1;
      else if (status === 'Low Stock') lowStock += 1;
      else outOfStock += 1;
    });

    return { inStock, lowStock, outOfStock, totalUnits };
  }, [products]);

  const filteredRows = useMemo(() => {
    return products
      .map((p) => ({
        ...p,
        categoryName: categoryMap[p.categoryId] || 'Grocery',
        stockState: getStockStatus(p.stock, p.reorderLevel),
      }))
      .filter((p) => {
        const q = search.trim().toLowerCase();
        const matchesTab = tab === 'All' || p.stockState === tab;
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode || '').toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q);
        return matchesTab && matchesSearch;
      });
  }, [products, categoryMap, tab, search]);

  const openUpdateDialog = (item) => {
    setEditingItem(item);
    setStockQty(String(item.stock));
    setReorderLevel(String(item.reorderLevel ?? 15));
    setError('');
  };

  const handleStockUpdate = () => {
    if (stockQty === '' || Number(stockQty) < 0) {
      setError('Stock quantity must be 0 or greater.');
      return;
    }
    if (reorderLevel === '' || Number(reorderLevel) < 1) {
      setError('Reorder threshold must be at least 1.');
      return;
    }
    updateProductStock(editingItem.id, Number(stockQty), Number(reorderLevel));
    setEditingItem(null);
  };

  const handleScanLookup = (codeToCheck) => {
    const clean = sanitizeCode128Input(codeToCheck).trim();
    if (!isValidCode128(clean)) {
      setScanError('Enter or scan a valid Code 128 barcode (min 3 characters).');
      return;
    }
    const matched = products.find(
      (p) => (p.barcode || '').toLowerCase() === clean.toLowerCase()
    );
    if (!matched) {
      setScanError(`No product mapped to Code 128 "${clean}".`);
      return;
    }
    setScanError('');
    setScanOpen(false);
    setScanInput('');
    openUpdateDialog(matched);
    showToast(`Matched ${matched.name} (${matched.sku}) via Code 128 scan.`, 'info');
  };

  const columns = [
    {
      field: 'name',
      headerName: 'SKU & Product',
      flex: 1.5,
      minWidth: 250,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={42} height={42} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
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
      field: 'barcode',
      headerName: 'Code 128 Barcode',
      width: 175,
      renderCell: (params) => <Code128Barcode value={params.value} compact />,
    },
    {
      field: 'categoryName',
      headerName: 'Category',
      flex: 0.9,
      minWidth: 150,
    },
    {
      field: 'stock',
      headerName: 'Available Stock',
      flex: 0.9,
      minWidth: 160,
      renderCell: (params) => {
        const cap = Math.max(params.row.reorderLevel * 4, 60);
        const pct = Math.min(100, Math.round((params.value / cap) * 100));
        const barColor =
          params.row.stockState === 'Out of Stock'
            ? '#B91C1C'
            : params.row.stockState === 'Low Stock'
            ? '#B45309'
            : '#800000';
        return (
          <Box sx={{ width: '100%', pr: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                {params.value} units
              </Typography>
              <Typography variant="caption" sx={{ color: '#6B6262' }}>
                Min {params.row.reorderLevel}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={pct}
              sx={{
                height: 6,
                borderRadius: 99,
                bgcolor: '#F2ECEC',
                '& .MuiLinearProgress-bar': { bgcolor: barColor, borderRadius: 99 },
              }}
            />
          </Box>
        );
      },
    },
    {
      field: 'stockState',
      headerName: 'Stock Health',
      width: 140,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Update Stock',
      width: 140,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<EditRoundedIcon fontSize="small" />}
          onClick={() => openUpdateDialog(params.row)}
          sx={{ py: 0.4, fontSize: '0.75rem' }}
        >
          Restock
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Inventory"
        subtitle="Track stock levels, scan Code 128 barcodes, and restock quantities."
        breadcrumbs={[{ label: 'Inventory' }]}
        action={
          <Button
            variant="contained"
            startIcon={<QrCodeScannerOutlinedIcon />}
            onClick={() => {
              setScanInput('');
              setScanError('');
              setScanOpen(true);
            }}
          >
            Scan Code 128
          </Button>
        }
      />

      <Box
        onMouseLeave={() => setHoveredCard(null)}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 2.25,
          mb: 3,
        }}
      >
        <StatCard
          highlight={activeCard === 'All'}
          onMouseEnter={() => setHoveredCard('All')}
          title="Total Units on Hand"
          value={inventoryStats.totalUnits}
          subtitle={`Across ${products.length} products`}
          onClick={() => handleTabChange('All')}
        />
        <StatCard
          highlight={activeCard === 'In Stock'}
          onMouseEnter={() => setHoveredCard('In Stock')}
          title="Available (In Stock)"
          value={inventoryStats.inStock}
          subtitle="Healthy stock levels"
          onClick={() => handleTabChange('In Stock')}
        />
        <StatCard
          highlight={activeCard === 'Low Stock'}
          onMouseEnter={() => setHoveredCard('Low Stock')}
          title="Low Stock Alerts"
          value={inventoryStats.lowStock}
          subtitle="At or below reorder threshold"
          trend="Restock Soon"
          trendDirection="down"
          onClick={() => handleTabChange('Low Stock')}
        />
        <StatCard
          highlight={activeCard === 'Out of Stock'}
          onMouseEnter={() => setHoveredCard('Out of Stock')}
          title="Out of Stock"
          value={inventoryStats.outOfStock}
          subtitle="Unavailable items"
          trend={inventoryStats.outOfStock > 0 ? 'Critical' : '0 Missing'}
          trendDirection={inventoryStats.outOfStock > 0 ? 'down' : 'up'}
          onClick={() => handleTabChange('Out of Stock')}
        />
      </Box>

      <Card className="admin-card">
        <Box sx={{ borderBottom: '1px solid #EAEAEA', px: 2 }}>
          <Tabs value={tab} onChange={(_, v) => handleTabChange(v)} variant="scrollable" scrollButtons="auto">
            {[
              { label: 'All', count: products.length },
              { label: 'In Stock', count: inventoryStats.inStock },
              { label: 'Low Stock', count: inventoryStats.lowStock },
              { label: 'Out of Stock', count: inventoryStats.outOfStock },
            ].map((item) => (
              <Tab
                key={item.label}
                value={item.label}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                    <span>{item.label}</span>
                    <Chip
                      label={item.count}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        bgcolor: tab === item.label ? '#800000' : '#F3EFEF',
                        color: tab === item.label ? '#FFFFFF' : '#5C001F',
                      }}
                    />
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Box>

        <CardContent sx={{ p: 2.5 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Scan or search Code 128 barcode, SKU, product, or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const q = search.trim().toLowerCase();
                const exact = products.find(
                  (p) => (p.barcode || '').toLowerCase() === q || p.sku.toLowerCase() === q
                );
                if (exact) openUpdateDialog(exact);
              }
            }}
            sx={{ mb: 2.5, maxWidth: { xs: '100%', sm: 460 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: '#8C7E7E' }} />
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ height: 500, width: '100%' }}>
            <DataGrid
              rows={filteredRows}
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

      {/* Restock Dialog */}
      <Dialog open={Boolean(editingItem)} onClose={() => setEditingItem(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          Update Stock Level
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          {editingItem && (
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: '#FAF7F7', borderRadius: '10px' }}>
                <GroceryImage src={editingItem.image} alt={editingItem.name} width={44} height={44} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {editingItem.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {editingItem.sku} • Current: {editingItem.stock} units
                  </Typography>
                </Box>
              </Box>

              {editingItem.barcode && (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Code128Barcode value={editingItem.barcode} height={38} />
                </Box>
              )}

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[10, 25, 50, 100].map((qty) => (
                  <Chip
                    key={qty}
                    label={`+${qty} units`}
                    clickable
                    onClick={() => setStockQty(String(Number(stockQty || 0) + qty))}
                    sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 700 }}
                  />
                ))}
              </Box>

              <TextField
                fullWidth
                size="small"
                type="number"
                label="New Available Stock *"
                value={stockQty}
                onChange={(e) => {
                  setStockQty(e.target.value);
                  setError('');
                }}
                error={Boolean(error)}
                helperText={error}
              />

              <TextField
                fullWidth
                size="small"
                type="number"
                label="Low Stock Alert Threshold *"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setEditingItem(null)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleStockUpdate} variant="contained">
            Save Stock
          </Button>
        </DialogActions>
      </Dialog>

      {/* Blinkit-style Scan Code 128 to Restock Dialog */}
      <Dialog open={scanOpen} onClose={() => setScanOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
          Scan Code 128 Barcode
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Use a USB/Bluetooth barcode scanner or enter a Code 128 barcode to jump directly to restocking.
            </Typography>
            <TextField
              autoFocus
              fullWidth
              size="small"
              label="Code 128 Barcode"
              placeholder="e.g. BLK-FV-101"
              value={scanInput}
              onChange={(e) => {
                setScanInput(sanitizeCode128Input(e.target.value));
                setScanError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleScanLookup(scanInput);
              }}
              error={Boolean(scanError)}
              helperText={scanError}
            />

            {isValidCode128(scanInput) && (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Code128Barcode value={scanInput} height={38} />
              </Box>
            )}

            <Box>
              <Typography variant="caption" sx={{ color: '#6B6262', fontWeight: 600, display: 'block', mb: 0.75 }}>
                Quick Test Barcodes (click to scan):
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                {products.slice(0, 4).map((p) => (
                  <Chip
                    key={p.id}
                    size="small"
                    clickable
                    label={p.barcode}
                    onClick={() => handleScanLookup(p.barcode)}
                    sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 600, fontSize: '0.72rem' }}
                  />
                ))}
              </Box>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setScanOpen(false)} variant="outlined" color="inherit">
            Close
          </Button>
          <Button onClick={() => handleScanLookup(scanInput)} variant="contained">
            Find & Restock
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Inventory;
