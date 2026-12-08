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
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusChip from '../components/common/StatusChip';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { formatCurrency } from '../utils/formatters';

const PAYMENT_TABS = ['All', 'Successful', 'Failed', 'Refunded', 'Pending Refund'];

const Payments = () => {
  const { payments, processRefund } = useAdmin();

  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  const [hoveredCard, setHoveredCard] = useState(null);
  const activeCard = hoveredCard || (tab === 'Pending Refund' ? 'Refunded' : tab);

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    resetPage();
  };

  const summary = useMemo(() => {
    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const successful = payments.filter((p) => p.status === 'Successful');
    const failed = payments.filter((p) => p.status === 'Failed');
    const refunded = payments.filter((p) => ['Refunded', 'Pending Refund'].includes(p.status));

    return {
      totalCount: payments.length,
      totalVolume: totalAmount,
      successAmount: successful.reduce((s, p) => s + p.amount, 0),
      successCount: successful.length,
      failedAmount: failed.reduce((s, p) => s + p.amount, 0),
      failedCount: failed.length,
      refundAmount: refunded.reduce((s, p) => s + p.amount, 0),
      refundCount: refunded.length,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesTab = tab === 'All' || p.status === tab;
      const matchesMethod = methodFilter === 'all' || p.method === methodFilter;
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.orderId.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.gatewayRef.toLowerCase().includes(q);
      return matchesTab && matchesMethod && matchesSearch;
    });
  }, [payments, tab, methodFilter, search]);

  const columns = [
    {
      field: 'id',
      headerName: 'Txn ID',
      width: 115,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#800000' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'orderId',
      headerName: 'Order ID',
      width: 110,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'customerName',
      headerName: 'Customer',
      flex: 1,
      minWidth: 160,
    },
    {
      field: 'method',
      headerName: 'Method',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{ bgcolor: '#FAF7F7', border: '1px solid #EAEAEA', fontWeight: 600 }}
        />
      ),
    },
    {
      field: 'gatewayRef',
      headerName: 'Gateway Ref',
      flex: 1,
      minWidth: 155,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      width: 115,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 800, color: '#5C001F' }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'date',
      headerName: 'Timestamp',
      width: 165,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 145,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 185,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ReceiptLongRoundedIcon fontSize="small" />}
            onClick={() => setReceiptTarget(params.row)}
            sx={{ py: 0.35, px: 1, fontSize: '0.73rem' }}
          >
            Receipt
          </Button>
          {(params.row.status === 'Successful' || params.row.status === 'Pending Refund') && (
            <Button
              size="small"
              variant="contained"
              onClick={() => setRefundTarget(params.row)}
              sx={{ py: 0.35, px: 1, fontSize: '0.73rem' }}
            >
              Refund
            </Button>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Payments & Refunds"
        subtitle="View transaction settlements and process refunds."
        breadcrumbs={[{ label: 'Payments & Refunds' }]}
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
          title="Total Payments Volume"
          value={formatCurrency(summary.totalVolume)}
          subtitle={`${summary.totalCount} total transactions`}
          onClick={() => handleTabChange('All')}
        />
        <StatCard
          highlight={activeCard === 'Successful'}
          onMouseEnter={() => setHoveredCard('Successful')}
          title="Successful Payments"
          value={formatCurrency(summary.successAmount)}
          subtitle={`${summary.successCount} settled transactions`}
          onClick={() => handleTabChange('Successful')}
        />
        <StatCard
          highlight={activeCard === 'Failed'}
          onMouseEnter={() => setHoveredCard('Failed')}
          title="Failed Transactions"
          value={formatCurrency(summary.failedAmount)}
          subtitle={`${summary.failedCount} failed attempts`}
          trendDirection="down"
          onClick={() => handleTabChange('Failed')}
        />
        <StatCard
          highlight={activeCard === 'Refunded'}
          onMouseEnter={() => setHoveredCard('Refunded')}
          title="Refunds & Pending"
          value={formatCurrency(summary.refundAmount)}
          subtitle={`${summary.refundCount} refunded or queued`}
          onClick={() => handleTabChange('Refunded')}
        />
      </Box>

      <Card className="admin-card">
        <Box sx={{ borderBottom: '1px solid #EAEAEA', px: 2 }}>
          <Tabs value={tab} onChange={(_, v) => handleTabChange(v)} variant="scrollable" scrollButtons="auto">
            {PAYMENT_TABS.map((t) => (
              <Tab key={t} value={t} label={t} />
            ))}
          </Tabs>
        </Box>

        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search Txn ID, Order ID, customer, or gateway reference..."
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
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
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

          <Box sx={{ height: 420, width: '100%' }}>
            <DataGrid
              rows={filteredPayments}
              columns={columns}
              rowHeight={60}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[5, 10, 15]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>

      {/* Receipt Modal */}
      <Dialog open={Boolean(receiptTarget)} onClose={() => setReceiptTarget(null)} maxWidth="xs" fullWidth>
        {receiptTarget && (
          <>
            <DialogTitle sx={{ fontWeight: 700, borderBottom: '1px solid #EAEAEA' }}>
              Transaction Receipt
            </DialogTitle>
            <DialogContent sx={{ pt: '20px !important' }}>
              <Stack spacing={1.25}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Transaction ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{receiptTarget.id}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Order ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#800000' }}>{receiptTarget.orderId}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Customer</Typography>
                  <Typography variant="body2">{receiptTarget.customerName}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Payment Method</Typography>
                  <Typography variant="body2">{receiptTarget.method}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Gateway Reference</Typography>
                  <Typography variant="body2">{receiptTarget.gatewayRef}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Date & Time</Typography>
                  <Typography variant="body2">{receiptTarget.date}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Amount</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#5C001F' }}>
                    {formatCurrency(receiptTarget.amount)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Settlement Status</Typography>
                  <StatusChip status={receiptTarget.status} />
                </Box>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
              <Button variant="contained" onClick={() => setReceiptTarget(null)}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Process Refund"
        message={`Issue a full refund of ${formatCurrency(refundTarget?.amount)} for transaction ${refundTarget?.id} (${refundTarget?.orderId})?`}
        confirmText="Issue Refund"
        confirmColor="primary"
        onClose={() => setRefundTarget(null)}
        onConfirm={() => {
          processRefund(refundTarget.id);
          setRefundTarget(null);
        }}
      />
    </Box>
  );
};

export default Payments;
