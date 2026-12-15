import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Tabs,
  Tab,
  TextField,
  MenuItem,
  Button,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Divider,
  Stack,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import { formatCurrency } from '../utils/formatters';

const ORDER_TABS = ['All', 'New', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
const ORDER_STATUSES = ['New', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];

const Orders = () => {
  const { orders, products, deliveryPartners, updateOrderStatus, assignDeliveryPartner } = useAdmin();

  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const productBarcodeMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.id] = p.barcode;
    });
    return map;
  }, [products]);

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const partnerMap = useMemo(() => {
    const map = {};
    deliveryPartners.forEach((dp) => {
      map[dp.id] = dp.name;
    });
    return map;
  }, [deliveryPartners]);

  const tabCounts = useMemo(() => {
    const counts = { All: orders.length };
    ORDER_STATUSES.forEach((st) => {
      counts[st] = orders.filter((o) => o.status === st).length;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchesTab = tab === 'All' || o.status === tab;
      const matchesPayment = paymentFilter === 'all' || o.paymentMethod === paymentFilter;
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerMobile.toLowerCase().includes(q);
      return matchesTab && matchesPayment && matchesSearch;
    });
  }, [orders, tab, paymentFilter, search]);

  const columns = [
    {
      field: 'id',
      headerName: 'Order ID',
      width: 115,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 800, color: '#800000' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'customerName',
      headerName: 'Customer',
      flex: 1.1,
      minWidth: 170,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }} noWrap>
            {params.row.customerName}
          </Typography>
          <Typography variant="caption" sx={{ color: '#6B6262', lineHeight: 1.3, mt: 0.2 }} noWrap>
            {params.row.customerMobile}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'orderDate',
      headerName: 'Order Time',
      width: 165,
    },
    {
      field: 'items',
      headerName: 'Items',
      width: 90,
      valueGetter: (value) => `${value?.length || 0} items`,
    },
    {
      field: 'totalAmount',
      headerName: 'Amount',
      width: 110,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#5C001F' }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'paymentMethod',
      headerName: 'Payment',
      width: 110,
    },
    {
      field: 'deliveryPartnerId',
      headerName: 'Rider',
      width: 145,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ color: params.value ? '#252525' : '#9CA3AF' }}>
          {partnerMap[params.value] || 'Unassigned'}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 115,
      sortable: false,
      renderCell: (params) => (
        <Tooltip title="View & Update Order">
          <Button
            size="small"
            variant="outlined"
            startIcon={<VisibilityRoundedIcon fontSize="small" />}
            onClick={() => setSelectedOrderId(params.row.id)}
            sx={{ py: 0.4, px: 1.2, fontSize: '0.75rem' }}
          >
            Details
          </Button>
        </Tooltip>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Orders"
        subtitle="Manage incoming orders, rider assignments, and delivery statuses."
        breadcrumbs={[{ label: 'Orders' }]}
      />

      <Card className="admin-card">
        <Box sx={{ borderBottom: '1px solid #EAEAEA', px: 2 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => {
              setTab(v);
              resetPage();
            }}
            variant="scrollable"
            scrollButtons="auto"
            textColor="primary"
            indicatorColor="primary"
          >
            {ORDER_TABS.map((t) => (
              <Tab
                key={t}
                value={t}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
                    <span>{t}</span>
                    <Chip
                      label={tabCounts[t] ?? 0}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        bgcolor: tab === t ? '#800000' : '#F3EFEF',
                        color: tab === t ? '#FFFFFF' : '#5C001F',
                      }}
                    />
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Box>

        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search by Order ID, customer name, or mobile..."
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
              label="Payment Method"
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', sm: 170 } }}
            >
              <MenuItem value="all">All Methods</MenuItem>
              <MenuItem value="UPI">UPI</MenuItem>
              <MenuItem value="Credit Card">Credit Card</MenuItem>
              <MenuItem value="Debit Card">Debit Card</MenuItem>
              <MenuItem value="Wallet">Wallet</MenuItem>
              <MenuItem value="COD">COD</MenuItem>
            </TextField>
          </Stack>

          <Box sx={{ height: 440, width: '100%' }}>
            <DataGrid
              rows={filteredOrders}
              columns={columns}
              rowHeight={64}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[5, 10, 15]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      {/* Order Details & Status Update Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedOrder && (
          <>
            <DialogTitle
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
                borderBottom: '1px solid #EAEAEA',
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#5C001F' }}>
                  Order {selectedOrder.id}
                </Typography>
                <Typography variant="caption" sx={{ color: '#6B6262' }}>
                  Placed on {selectedOrder.orderDate} • SLA: {selectedOrder.deliveryEta}
                </Typography>
              </Box>
              <StatusChip status={selectedOrder.status} size="medium" />
            </DialogTitle>

            <DialogContent sx={{ pt: '20px !important' }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  gap: 2,
                  mb: 2.5,
                }}
              >
                <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#FAF7F7', border: '1px solid #EAEAEA' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#800000' }}>
                    CUSTOMER & DELIVERY ADDRESS
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 0.75 }}>
                    {selectedOrder.customerName}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5, color: '#6B6262' }}>
                    <PhoneRoundedIcon sx={{ fontSize: 15 }} />
                    <Typography variant="caption">{selectedOrder.customerMobile}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mt: 0.5, color: '#6B6262' }}>
                    <LocationOnRoundedIcon sx={{ fontSize: 16, mt: 0.1 }} />
                    <Typography variant="caption">{selectedOrder.deliveryAddress}</Typography>
                  </Box>
                </Box>

                <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#FDF2F2', border: '1px solid #EED5D8' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#800000' }}>
                    DISPATCH & STATUS CONTROLS
                  </Typography>
                  <Stack spacing={1.5} sx={{ mt: 1 }}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Update Order Status"
                      value={selectedOrder.status}
                      onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: '10px' }}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <MenuItem key={st} value={st}>
                          {st}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Assign Delivery Partner"
                      value={selectedOrder.deliveryPartnerId || ''}
                      onChange={(e) => assignDeliveryPartner(selectedOrder.id, e.target.value)}
                      sx={{ bgcolor: '#FFFFFF', borderRadius: '10px' }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocalShippingRoundedIcon fontSize="small" sx={{ color: '#800000' }} />
                          </InputAdornment>
                        ),
                      }}
                    >
                      <MenuItem value="">Unassigned</MenuItem>
                      {deliveryPartners
                        .filter((dp) => dp.isActive)
                        .map((dp) => (
                          <MenuItem key={dp.id} value={dp.id}>
                            {dp.name} ({dp.zone})
                          </MenuItem>
                        ))}
                    </TextField>
                  </Stack>
                </Box>
              </Box>

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Order Items ({selectedOrder.items.length})
              </Typography>
              <Box sx={{ border: '1px solid #EAEAEA', borderRadius: '12px', overflowX: 'auto', mb: 2 }}>
                <Table size="small" sx={{ minWidth: 480 }}>
                  <TableHead sx={{ bgcolor: '#FAF7F7' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Item</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Code 128</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Unit Price</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Qty</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Line Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedOrder.items.map((item, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>
                          <Typography variant="caption" className="tabular-nums" sx={{ color: '#5C001F', fontWeight: 600 }}>
                            {productBarcodeMap[item.productId] || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{formatCurrency(item.price)}</TableCell>
                        <TableCell align="right">{item.qty}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatCurrency(item.price * item.qty)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Box sx={{ width: { xs: '100%', sm: 260 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography variant="body2">{formatCurrency(selectedOrder.subtotal)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">Delivery Fee</Typography>
                    <Typography variant="body2">
                      {selectedOrder.deliveryFee === 0 ? 'FREE' : formatCurrency(selectedOrder.deliveryFee)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Discount</Typography>
                    <Typography variant="body2" sx={{ color: '#800000' }}>
                      -{formatCurrency(selectedOrder.discount)}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Grand Total</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#5C001F' }}>
                      {formatCurrency(selectedOrder.totalAmount)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
              <Button variant="contained" onClick={() => setSelectedOrderId(null)}>
                Done
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Orders;
