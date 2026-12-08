import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Avatar,
  Chip,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatusChip from '../components/common/StatusChip';
import { formatCurrency } from '../utils/formatters';

const Customers = () => {
  const { customers, orders } = useAdmin();

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const resetPage = () => {
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const enrichedCustomers = useMemo(() => {
    return customers.map((cust) => {
      const custOrders = orders.filter((o) => o.customerId === cust.id);
      const totalSpent = custOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0);
      return {
        ...cust,
        totalOrders: custOrders.length,
        totalSpent,
        orderHistory: custOrders,
      };
    });
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    return enrichedCustomers.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q);
      const matchesTier = tierFilter === 'all' || c.tier === tierFilter;
      return matchesSearch && matchesTier;
    });
  }, [enrichedCustomers, search, tierFilter]);

  const selectedCustomer = useMemo(
    () => enrichedCustomers.find((c) => c.id === selectedCustomerId) || null,
    [enrichedCustomers, selectedCustomerId]
  );

  const columns = [
    {
      field: 'name',
      headerName: 'Customer',
      flex: 1.2,
      minWidth: 210,
      renderCell: (params) => {
        const initials = params.row.name
          .split(' ')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5 }}>
            <Avatar sx={{ width: 38, height: 38, bgcolor: '#800000', fontSize: '0.82rem', fontWeight: 700 }}>
              {initials}
            </Avatar>
            <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap>
                {params.row.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#6B6262', lineHeight: 1.3, mt: 0.15 }} noWrap>
                Joined {params.row.joinedDate}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'mobile',
      headerName: 'Mobile',
      width: 150,
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1,
      minWidth: 190,
    },
    {
      field: 'address',
      headerName: 'Delivery Address',
      flex: 1.3,
      minWidth: 220,
    },
    {
      field: 'tier',
      headerName: 'Tier',
      width: 105,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            fontWeight: 700,
            bgcolor: params.value === 'Platinum' ? '#5C001F' : params.value === 'Gold' ? '#FDF2F2' : '#F3F4F6',
            color: params.value === 'Platinum' ? '#FFFFFF' : params.value === 'Gold' ? '#800000' : '#4B5563',
          }}
        />
      ),
    },
    {
      field: 'totalOrders',
      headerName: 'Orders',
      width: 90,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'totalSpent',
      headerName: 'Total Spent',
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#5C001F' }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Profile',
      width: 110,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<VisibilityRoundedIcon fontSize="small" />}
          onClick={() => setSelectedCustomerId(params.row.id)}
          sx={{ py: 0.4, px: 1.2, fontSize: '0.75rem' }}
        >
          History
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Customers"
        subtitle="Customer accounts, contact details, and order history."
        breadcrumbs={[{ label: 'Customers' }]}
      />

      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
            <TextField
              size="small"
              placeholder="Search customers by name, mobile, email, or address..."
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
              label="Loyalty Tier"
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value);
                resetPage();
              }}
              sx={{ minWidth: { xs: '100%', sm: 160 } }}
            >
              <MenuItem value="all">All Tiers</MenuItem>
              <MenuItem value="Platinum">Platinum</MenuItem>
              <MenuItem value="Gold">Gold</MenuItem>
              <MenuItem value="Regular">Regular</MenuItem>
            </TextField>
          </Stack>

          <Box sx={{ height: 430, width: '100%' }}>
            <DataGrid
              rows={filteredCustomers}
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

      {/* Customer Profile & Order History Dialog */}
      <Dialog
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomerId(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedCustomer && (
          <>
            <DialogTitle
              sx={{
                borderBottom: '1px solid #EAEAEA',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ width: 44, height: 44, bgcolor: '#800000', fontWeight: 700 }}>
                  {selectedCustomer.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {selectedCustomer.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6B6262' }}>
                    {selectedCustomer.tier} Member • Joined {selectedCustomer.joinedDate}
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={`${selectedCustomer.totalOrders} Orders • ${formatCurrency(selectedCustomer.totalSpent)}`}
                sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 700 }}
              />
            </DialogTitle>
            <DialogContent sx={{ pt: '20px !important' }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  bgcolor: '#FAF7F7',
                  border: '1px solid #EAEAEA',
                  mb: 2.5,
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 1.5,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneRoundedIcon fontSize="small" sx={{ color: '#800000' }} />
                  <Typography variant="body2">{selectedCustomer.mobile}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmailRoundedIcon fontSize="small" sx={{ color: '#800000' }} />
                  <Typography variant="body2">{selectedCustomer.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, gridColumn: { sm: 'span 2' } }}>
                  <LocationOnRoundedIcon fontSize="small" sx={{ color: '#800000', mt: 0.2 }} />
                  <Typography variant="body2">{selectedCustomer.address}</Typography>
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
                Order History ({selectedCustomer.orderHistory.length})
              </Typography>

              {selectedCustomer.orderHistory.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No orders recorded for this customer yet.
                </Typography>
              ) : (
                <Box sx={{ border: '1px solid #EAEAEA', borderRadius: '12px', overflowX: 'auto' }}>
                  <Table size="small" sx={{ minWidth: 540 }}>
                    <TableHead sx={{ bgcolor: '#FAF7F7' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Items</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Payment</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedCustomer.orderHistory.map((ord) => (
                        <TableRow key={ord.id}>
                          <TableCell sx={{ fontWeight: 700, color: '#800000' }}>{ord.id}</TableCell>
                          <TableCell>{ord.orderDate}</TableCell>
                          <TableCell>{ord.items.length} items</TableCell>
                          <TableCell>{ord.paymentMethod}</TableCell>
                          <TableCell>
                            <StatusChip status={ord.status} />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {formatCurrency(ord.totalAmount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAEAEA' }}>
              <Button variant="contained" onClick={() => setSelectedCustomerId(null)}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Customers;
