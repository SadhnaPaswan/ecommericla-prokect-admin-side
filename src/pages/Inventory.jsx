import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  TextField,
  MenuItem,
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
  Switch,
  FormControlLabel,
  Alert,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import KeyboardOutlinedIcon from '@mui/icons-material/KeyboardOutlined';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import Code128Barcode from '../components/common/Code128Barcode';
import CameraBarcodeScanner from '../components/common/CameraBarcodeScanner';
import { getStockStatus } from '../utils/formatters';
import { sanitizeCode128Input, isValidCode128 } from '../utils/barcode';

const OPERATION_OPTIONS = [
  { value: 'stock_in', label: 'Stock In (+)' },
  { value: 'stock_out', label: 'Stock Out (-)' },
  { value: 'adjust_add', label: 'Adjust (+)' },
  { value: 'adjust_remove', label: 'Adjust (-)' },
];

const REASON_PRESETS = {
  stock_in: ['Supplier GRN received', 'Warehouse transfer in', 'Return restock'],
  stock_out: ['Order fulfillment dispatch', 'Store transfer out', 'Bulk B2B order'],
  adjust_add: ['Cycle count audit surplus', 'Found misplaced stock'],
  adjust_remove: ['Damaged pack write-off', 'Expired stock removal', 'Audit shortage'],
};

const Inventory = () => {
  const { products, categories, stockLogs, adjustProductStock, showToast } = useAdmin();

  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [logOpFilter, setLogOpFilter] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 6 });
  const [logPaginationModel, setLogPaginationModel] = useState({ page: 0, pageSize: 6 });
  const [hoveredCard, setHoveredCard] = useState(null);

  // Stock Operation Dialog state
  const [editingProductId, setEditingProductId] = useState(null);
  const [operation, setOperation] = useState('stock_in');
  const [opQuantity, setOpQuantity] = useState('10');
  const [opReason, setOpReason] = useState('');
  const [reorderLevel, setReorderLevel] = useState('15');
  const [opError, setOpError] = useState('');

  // Scan Dialog state (USB / Rapid Keyboard + Camera + Continuous Scan)
  const [scanOpen, setScanOpen] = useState(false);
  const [scanMode, setScanMode] = useState('keyboard'); // 'keyboard' | 'camera'
  const [scanInput, setScanInput] = useState('');
  const [scanError, setScanError] = useState('');
  const [continuousScan, setContinuousScan] = useState(false);

  const scanInputRef = useRef(null);
  const scanTimerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });

  const editingItem = useMemo(
    () => products.find((p) => p.id === editingProductId) || null,
    [products, editingProductId]
  );

  const activeCard = hoveredCard || (tab === 'Audit Log' ? 'All' : tab);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
    setLogPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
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
    if (tab === 'Audit Log') return [];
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

  const filteredLogs = useMemo(() => {
    return stockLogs.filter((log) => {
      const q = search.trim().toLowerCase();
      const matchesOp = logOpFilter === 'all' || log.operation === logOpFilter;
      const matchesSearch =
        !q ||
        log.productName.toLowerCase().includes(q) ||
        log.sku.toLowerCase().includes(q) ||
        log.barcode.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q);
      return matchesOp && matchesSearch;
    });
  }, [stockLogs, search, logOpFilter]);

  const openStockOpsDialog = (item, defaultOp = 'stock_in') => {
    setEditingProductId(item.id);
    setOperation(defaultOp);
    setOpQuantity('10');
    setOpReason('');
    setReorderLevel(String(item.reorderLevel ?? 15));
    setOpError('');
  };

  const openScanDialog = (mode = 'keyboard') => {
    setScanMode(mode);
    setScanInput('');
    setScanError('');
    setScanOpen(true);
  };

  const handleScanLookup = (codeToCheck) => {
    const clean = sanitizeCode128Input(codeToCheck).trim();
    if (!isValidCode128(clean)) {
      setScanError('Enter or scan a valid Code 128 barcode (min 3 characters).');
      return;
    }

    // 600ms double-scan cooldown guard
    const now = Date.now();
    if (lastScanRef.current.code === clean && now - lastScanRef.current.time < 600) {
      return;
    }
    lastScanRef.current = { code: clean, time: now };

    const matched = products.find(
      (p) => (p.barcode || '').toLowerCase() === clean.toLowerCase()
    );

    if (!matched) {
      setScanError(`Product not found. No SKU mapped to "${clean}".`);
      return;
    }

    // Inactive Product Guard
    if (matched.status !== 'Active') {
      setScanError(
        `Product "${matched.name}" (${matched.barcode}) is Inactive. Activate it in Products before stock changes.`
      );
      showToast('Scanned product is Inactive.', 'warning');
      return;
    }

    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    setScanError('');
    setScanOpen(false);
    setScanInput('');
    openStockOpsDialog(matched, 'stock_in');
    showToast(`Matched ${matched.name} (${matched.sku}) via Code 128 scan.`, 'info');
  };

  const handleScanInputChange = (rawVal) => {
    const cleaned = sanitizeCode128Input(rawVal);
    setScanInput(cleaned);
    setScanError('');

    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    const trimmed = cleaned.trim();
    if (trimmed.length >= 6) {
      // Auto-detect rapid USB scanner burst after 500ms pause if exact match exists
      scanTimerRef.current = setTimeout(() => {
        const exact = products.find(
          (p) => (p.barcode || '').toLowerCase() === trimmed.toLowerCase()
        );
        if (exact) {
          handleScanLookup(trimmed);
        }
      }, 500);
    }
  };

  const handleApplyStockOperation = () => {
    if (!editingItem) return;
    const qty = Number(opQuantity);
    if (!opQuantity || Number.isNaN(qty) || qty < 1) {
      setOpError('Please enter a valid quantity (at least 1).');
      return;
    }
    if (reorderLevel === '' || Number(reorderLevel) < 1) {
      setOpError('Reorder threshold must be at least 1.');
      return;
    }

    const result = adjustProductStock({
      productId: editingItem.id,
      operation,
      quantity: qty,
      reason: opReason,
      reorderLevel: Number(reorderLevel),
    });

    if (!result.ok) {
      setOpError(result.message);
      return;
    }

    setOpError('');
    if (continuousScan) {
      setEditingProductId(null);
      setScanMode('keyboard');
      setScanInput('');
      setScanError('');
      setScanOpen(true);
      setTimeout(() => scanInputRef.current?.focus(), 80);
    } else {
      setEditingProductId(null);
    }
  };

  const inventoryColumns = [
    {
      field: 'name',
      headerName: 'SKU & Product',
      flex: 1.5,
      minWidth: 250,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={42} height={42} />
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
              {params.row.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6B6262', lineHeight: 1.3, mt: 0.15 }} noWrap>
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
      width: 135,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Stock Ops',
      width: 145,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<EditRoundedIcon fontSize="small" />}
          onClick={() => openStockOpsDialog(params.row, 'stock_in')}
          sx={{ py: 0.4, fontSize: '0.75rem' }}
        >
          In / Out
        </Button>
      ),
    },
  ];

  const auditLogColumns = [
    {
      field: 'timestamp',
      headerName: 'Date & Time',
      width: 165,
    },
    {
      field: 'productName',
      headerName: 'Product',
      flex: 1.3,
      minWidth: 210,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }} noWrap>
            {params.row.productName}
          </Typography>
          <Typography variant="caption" sx={{ color: '#6B6262', lineHeight: 1.3, mt: 0.15 }} noWrap>
            {params.row.sku} • {params.row.barcode}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'operation',
      headerName: 'Operation',
      width: 120,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      width: 85,
      renderCell: (params) => {
        const isMinus =
          params.row.operation === 'Stock Out' || params.row.operation === 'Adjust -';
        return (
          <Typography
            variant="body2"
            className="tabular-nums"
            sx={{ fontWeight: 700, color: isMinus ? '#991B1B' : '#3730A3' }}
          >
            {isMinus ? `-${params.value}` : `+${params.value}`}
          </Typography>
        );
      },
    },
    {
      field: 'newStock',
      headerName: 'Stock Change',
      width: 130,
      renderCell: (params) => (
        <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600 }}>
          {params.row.previousStock} → {params.row.newStock}
        </Typography>
      ),
    },
    {
      field: 'reason',
      headerName: 'Reason',
      flex: 1.1,
      minWidth: 180,
    },
    {
      field: 'performedBy',
      headerName: 'Updated By',
      width: 150,
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Inventory"
        subtitle="Stock In/Out operations, USB & camera Code 128 scanning, and audit log."
        breadcrumbs={[{ label: 'Inventory' }]}
        action={
          <>
            <Button
              variant="outlined"
              startIcon={<PhotoCameraOutlinedIcon />}
              onClick={() => openScanDialog('camera')}
            >
              Camera Scan
            </Button>
            <Button
              variant="contained"
              startIcon={<QrCodeScannerOutlinedIcon />}
              onClick={() => openScanDialog('keyboard')}
            >
              Scan Code 128
            </Button>
          </>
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
              { label: 'Audit Log', title: 'Stock Audit Log', count: stockLogs.length },
            ].map((item) => (
              <Tab
                key={item.label}
                value={item.label}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                    <span>{item.title || item.label}</span>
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

        <CardContent sx={{ p: { xs: 1.75, sm: 2.5 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ mb: 2.5 }}
            alignItems={{ sm: 'center' }}
          >
            <TextField
              size="small"
              fullWidth
              placeholder={
                tab === 'Audit Log'
                  ? 'Search audit logs by product, SKU, barcode, or reason...'
                  : 'Scan or search Code 128 barcode, SKU, product, or category...'
              }
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
                setLogPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && tab !== 'Audit Log') {
                  const q = search.trim().toLowerCase();
                  const exact = products.find(
                    (p) => (p.barcode || '').toLowerCase() === q || p.sku.toLowerCase() === q
                  );
                  if (exact) {
                    if (exact.status !== 'Active') {
                      showToast(`"${exact.name}" is Inactive.`, 'warning');
                    } else {
                      openStockOpsDialog(exact, 'stock_in');
                    }
                  }
                }
              }}
              sx={{ flex: 1, maxWidth: { xs: '100%', sm: 480 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: '#8C7E7E' }} />
                  </InputAdornment>
                ),
              }}
            />

            {tab === 'Audit Log' && (
              <TextField
                select
                size="small"
                label="Operation"
                value={logOpFilter}
                onChange={(e) => {
                  setLogOpFilter(e.target.value);
                  setLogPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
                }}
                sx={{ minWidth: { xs: '100%', sm: 165 } }}
              >
                <MenuItem value="all">All Operations</MenuItem>
                <MenuItem value="Stock In">Stock In</MenuItem>
                <MenuItem value="Stock Out">Stock Out</MenuItem>
                <MenuItem value="Adjust +">Adjust +</MenuItem>
                <MenuItem value="Adjust -">Adjust -</MenuItem>
              </TextField>
            )}
          </Stack>

          <Box sx={{ height: 480, width: '100%' }}>
            {tab === 'Audit Log' ? (
              <DataGrid
                rows={filteredLogs}
                columns={auditLogColumns}
                rowHeight={60}
                paginationModel={logPaginationModel}
                onPaginationModelChange={setLogPaginationModel}
                pageSizeOptions={[6, 10, 20]}
                disableRowSelectionOnClick
              />
            ) : (
              <DataGrid
                rows={filteredRows}
                columns={inventoryColumns}
                rowHeight={64}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={[6, 10, 18]}
                disableRowSelectionOnClick
              />
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Stock In / Stock Out / Stock Adjustment Dialog */}
      <Dialog
        open={Boolean(editingItem)}
        onClose={() => setEditingProductId(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            borderBottom: '1px solid #EAEAEA',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <span>Stock Operations (In / Out / Adjust)</span>
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={continuousScan}
                onChange={(e) => setContinuousScan(e.target.checked)}
              />
            }
            label={<Typography variant="caption" sx={{ fontWeight: 600 }}>Continuous Scan</Typography>}
            sx={{ mr: 0 }}
          />
        </DialogTitle>

        <DialogContent sx={{ pt: '20px !important' }}>
          {editingItem && (
            <Stack spacing={2}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 1.5,
                  p: 1.5,
                  bgcolor: '#FAF7F7',
                  borderRadius: '10px',
                  border: '1px solid #EAEAEA',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <GroceryImage src={editingItem.image} alt={editingItem.name} width={44} height={44} />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {editingItem.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {editingItem.sku} • Current Stock:{' '}
                      <strong className="tabular-nums" style={{ color: '#800000' }}>
                        {editingItem.stock} units
                      </strong>
                    </Typography>
                  </Box>
                </Box>
                {editingItem.barcode && <Code128Barcode value={editingItem.barcode} compact />}
              </Box>

              {/* Operation Selector */}
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#6B6262', display: 'block', mb: 0.75 }}>
                  Select Operation
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  size="small"
                  value={operation}
                  onChange={(_, val) => {
                    if (val) {
                      setOperation(val);
                      setOpError('');
                    }
                  }}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                    '& .MuiToggleButton-root': {
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      py: 0.85,
                      borderColor: '#EAEAEA',
                      '&.Mui-selected': {
                        bgcolor: '#800000',
                        color: '#FFFFFF',
                        '&:hover': { bgcolor: '#5C001F' },
                      },
                    },
                  }}
                >
                  {OPERATION_OPTIONS.map((opt) => (
                    <ToggleButton key={opt.value} value={opt.value}>
                      {opt.value === 'stock_in' && <AddCircleOutlineRoundedIcon sx={{ fontSize: 15, mr: 0.5 }} />}
                      {opt.value === 'stock_out' && <RemoveCircleOutlineRoundedIcon sx={{ fontSize: 15, mr: 0.5 }} />}
                      {(opt.value === 'adjust_add' || opt.value === 'adjust_remove') && (
                        <TuneRoundedIcon sx={{ fontSize: 15, mr: 0.5 }} />
                      )}
                      {opt.label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>

              {/* Quick Quantity Chips */}
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="caption" sx={{ color: '#6B6262', mr: 0.5 }}>
                  Quick Qty:
                </Typography>
                {[1, 5, 10, 25, 50].map((qty) => (
                  <Chip
                    key={qty}
                    label={`${qty} units`}
                    size="small"
                    clickable
                    onClick={() => {
                      setOpQuantity(String(qty));
                      setOpError('');
                    }}
                    sx={{
                      bgcolor: Number(opQuantity) === qty ? '#800000' : '#FDF2F2',
                      color: Number(opQuantity) === qty ? '#FFFFFF' : '#800000',
                      fontWeight: 700,
                    }}
                  />
                ))}
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label={
                    operation === 'stock_out' || operation === 'adjust_remove'
                      ? 'Quantity to Remove *'
                      : 'Quantity to Add *'
                  }
                  value={opQuantity}
                  onChange={(e) => {
                    setOpQuantity(e.target.value);
                    setOpError('');
                  }}
                  error={Boolean(opError)}
                  helperText={
                    opError ||
                    `Projected stock: ${
                      operation === 'stock_out' || operation === 'adjust_remove'
                        ? Math.max(0, editingItem.stock - Number(opQuantity || 0))
                        : editingItem.stock + Number(opQuantity || 0)
                    } units`
                  }
                />

                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Low Stock Alert Threshold *"
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(e.target.value)}
                />
              </Box>

              <Box>
                <TextField
                  fullWidth
                  size="small"
                  label="Audit Reason / Note"
                  placeholder={REASON_PRESETS[operation]?.[0] || 'Reason for stock movement'}
                  value={opReason}
                  onChange={(e) => setOpReason(e.target.value)}
                />
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mt: 0.75 }}>
                  {(REASON_PRESETS[operation] || []).map((preset) => (
                    <Chip
                      key={preset}
                      size="small"
                      label={preset}
                      clickable
                      onClick={() => setOpReason(preset)}
                      sx={{ fontSize: '0.7rem', bgcolor: '#FAF7F7', color: '#5C001F' }}
                    />
                  ))}
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
          <Button onClick={() => setEditingProductId(null)} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button onClick={handleApplyStockOperation} variant="contained">
            {continuousScan ? 'Apply & Scan Next' : 'Apply Stock Update'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Scan Code 128 Dialog (USB Rapid Auto-Detect + Live Camera Scanner) */}
      <Dialog open={scanOpen} onClose={() => setScanOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA', pb: 1.5 }}>
          Scan Code 128 Barcode
        </DialogTitle>

        <Box sx={{ borderBottom: '1px solid #EAEAEA', px: 2 }}>
          <Tabs
            value={scanMode}
            onChange={(_, v) => {
              setScanMode(v);
              setScanError('');
            }}
            variant="fullWidth"
          >
            <Tab
              value="keyboard"
              icon={<KeyboardOutlinedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="USB / Manual"
            />
            <Tab
              value="camera"
              icon={<PhotoCameraOutlinedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label="Camera Scan"
            />
          </Tabs>
        </Box>

        <DialogContent sx={{ pt: '18px !important' }}>
          <Stack spacing={2}>
            {scanMode === 'keyboard' ? (
              <>
                <Typography variant="body2" color="text.secondary">
                  Scan with a USB/Bluetooth barcode gun (auto-detects after 500ms or Enter) or type a Code 128 value.
                </Typography>
                <TextField
                  inputRef={scanInputRef}
                  autoFocus
                  fullWidth
                  size="small"
                  label="Code 128 Barcode"
                  placeholder="e.g. BLK-FV-101"
                  value={scanInput}
                  onChange={(e) => handleScanInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleScanLookup(scanInput);
                    }
                  }}
                  error={Boolean(scanError)}
                  helperText={scanError}
                />

                {isValidCode128(scanInput) && (
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Code128Barcode value={scanInput} height={38} />
                  </Box>
                )}
              </>
            ) : (
              <>
                <CameraBarcodeScanner
                  active={scanOpen && scanMode === 'camera'}
                  onScan={(decodedText) => handleScanLookup(decodedText)}
                />
                {scanError && (
                  <Alert severity="error" sx={{ borderRadius: '8px', fontSize: '0.8rem' }}>
                    {scanError}
                  </Alert>
                )}
              </>
            )}

            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={continuousScan}
                  onChange={(e) => setContinuousScan(e.target.checked)}
                />
              }
              label={
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  Continuous scan mode (auto-return here after stock update)
                </Typography>
              }
            />

            <Box>
              <Typography variant="caption" sx={{ color: '#6B6262', fontWeight: 600, display: 'block', mb: 0.75 }}>
                Quick Test Barcodes (click to test scan & inactive guard):
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                {products.slice(0, 3).map((p) => (
                  <Chip
                    key={p.id}
                    size="small"
                    clickable
                    label={p.barcode}
                    onClick={() => handleScanLookup(p.barcode)}
                    sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 600, fontSize: '0.72rem' }}
                  />
                ))}
                {products
                  .filter((p) => p.status === 'Inactive')
                  .slice(0, 1)
                  .map((p) => (
                    <Chip
                      key={p.id}
                      size="small"
                      clickable
                      label={`${p.barcode} (Inactive)`}
                      onClick={() => handleScanLookup(p.barcode)}
                      sx={{ bgcolor: '#F3F4F6', color: '#4B5563', fontWeight: 600, fontSize: '0.72rem' }}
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
          {scanMode === 'keyboard' && (
            <Button onClick={() => handleScanLookup(scanInput)} variant="contained">
              Find Product
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Inventory;
