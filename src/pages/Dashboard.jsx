import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  Stack,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { BarChart, LineChart } from '@mui/x-charts';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusChip from '../components/common/StatusChip';
import GroceryImage from '../components/common/GroceryImage';
import { WEEKLY_SALES_DATA, MONTHLY_REVENUE_DATA } from '../data/mockData';
import { formatCurrency, formatNumber, getDiscountedPrice } from '../utils/formatters';

const Dashboard = () => {
  const navigate = useNavigate();
  const { orders, customers, products, categories } = useAdmin();
  const [ordersPagination, setOrdersPagination] = useState({ page: 0, pageSize: 5 });
  const [hoveredKpi, setHoveredKpi] = useState(null);
  const activeKpi = hoveredKpi || 'revenue';

  const metrics = useMemo(() => {
    const orderRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const totalMonthlyBaseline = MONTHLY_REVENUE_DATA.reduce((sum, m) => sum + m.revenue, 0);
    const totalRevenue = totalMonthlyBaseline + orderRevenue;

    const pendingOrders = orders.filter((o) =>
      ['New', 'Processing', 'Out for Delivery'].includes(o.status)
    ).length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const todaysOrders = orders.filter(
      (o) => o.orderDate.startsWith('2026-12-07') && o.status !== 'Cancelled'
    );
    const todaysSales = 121200 + todaysOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const lowStockProducts = products.filter((p) => p.stock <= p.reorderLevel).length;

    return {
      totalRevenue,
      totalOrders: 5710 + orders.length,
      totalCustomers: 1840 + customers.length,
      totalProducts: products.length,
      pendingOrders,
      deliveredOrders: 5412 + deliveredOrders,
      todaysSales,
      lowStockProducts,
    };
  }, [orders, customers, products]);

  const topSellingProducts = useMemo(() => {
    return [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);
  }, [products]);

  const recentOrdersColumns = [
    {
      field: 'id',
      headerName: 'Order ID',
      width: 110,
      renderCell: (params) => (
        <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700, color: '#800000' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'customerName',
      headerName: 'Customer',
      flex: 1,
      minWidth: 150,
    },
    {
      field: 'items',
      headerName: 'Items',
      width: 85,
      valueGetter: (value) => `${value?.length || 0} items`,
    },
    {
      field: 'totalAmount',
      headerName: 'Amount',
      width: 100,
      renderCell: (params) => (
        <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600 }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'paymentMethod',
      headerName: 'Method',
      width: 105,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 140,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
  ];

  const categoryNameMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [categories]);

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of store sales, orders, and inventory."
        action={
          <>
            <Button variant="outlined" onClick={() => navigate('/inventory')}>
              Low Stock ({metrics.lowStockProducts})
            </Button>
            <Button variant="contained" onClick={() => navigate('/orders')}>
              View Orders
            </Button>
          </>
        }
      />

      {/* KPI Cards Grid (top border follows hovered card) */}
      <Box onMouseLeave={() => setHoveredKpi(null)}>
        {/* Primary KPI Row */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 2,
            mb: 2,
          }}
        >
          <StatCard
            highlight={activeKpi === 'revenue'}
            onMouseEnter={() => setHoveredKpi('revenue')}
            title="Total Revenue"
            value={formatCurrency(metrics.totalRevenue)}
            subtitle="Year-to-date revenue"
            trend="+18.4%"
            onClick={() => navigate('/reports')}
          />
          <StatCard
            highlight={activeKpi === 'todaySales'}
            onMouseEnter={() => setHoveredKpi('todaySales')}
            title="Today's Sales"
            value={formatCurrency(metrics.todaysSales)}
            subtitle="Dec 07 sales"
            trend="+16.2%"
            onClick={() => navigate('/reports')}
          />
          <StatCard
            highlight={activeKpi === 'totalOrders'}
            onMouseEnter={() => setHoveredKpi('totalOrders')}
            title="Total Orders"
            value={formatNumber(metrics.totalOrders)}
            subtitle={`${orders.length} active orders`}
            trend="+12.1%"
            onClick={() => navigate('/orders')}
          />
          <StatCard
            highlight={activeKpi === 'pendingOrders'}
            onMouseEnter={() => setHoveredKpi('pendingOrders')}
            title="Pending Orders"
            value={formatNumber(metrics.pendingOrders)}
            subtitle="Awaiting delivery"
            onClick={() => navigate('/orders')}
          />
        </Box>

        {/* Secondary KPI Row */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 2,
            mb: 3,
          }}
        >
          <StatCard
            highlight={activeKpi === 'deliveredOrders'}
            onMouseEnter={() => setHoveredKpi('deliveredOrders')}
            title="Delivered Orders"
            value={formatNumber(metrics.deliveredOrders)}
            subtitle="Completed orders"
            trend="+14.8%"
            onClick={() => navigate('/orders')}
          />
          <StatCard
            highlight={activeKpi === 'totalCustomers'}
            onMouseEnter={() => setHoveredKpi('totalCustomers')}
            title="Total Customers"
            value={formatNumber(metrics.totalCustomers)}
            subtitle="Registered accounts"
            trend="+9.5%"
            onClick={() => navigate('/customers')}
          />
          <StatCard
            highlight={activeKpi === 'totalProducts'}
            onMouseEnter={() => setHoveredKpi('totalProducts')}
            title="Total Products"
            value={formatNumber(metrics.totalProducts)}
            subtitle={`${categories.length} categories`}
            onClick={() => navigate('/products')}
          />
          <StatCard
            highlight={activeKpi === 'lowStock'}
            onMouseEnter={() => setHoveredKpi('lowStock')}
            title="Low Stock Products"
            value={formatNumber(metrics.lowStockProducts)}
            subtitle="Needs restock"
            trend={metrics.lowStockProducts > 0 ? 'Action needed' : 'OK'}
            trendDirection={metrics.lowStockProducts > 0 ? 'down' : 'up'}
            onClick={() => navigate('/inventory')}
          />
        </Box>
      </Box>

      {/* Weekly Sales & Monthly Revenue Charts */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: 2.5,
          mb: 3,
        }}
      >
        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Box>
                <Typography variant="h6" sx={{ fontSize: '0.96rem' }}>
                  Weekly Sales
                </Typography>
                <Typography variant="caption" sx={{ color: '#6B6262' }}>
                  Last 7 days
                </Typography>
              </Box>
            </Box>
            <Box sx={{ width: '100%', height: 275 }}>
              <BarChart
                grid={{ horizontal: true }}
                xAxis={[
                  {
                    scaleType: 'band',
                    data: WEEKLY_SALES_DATA.map((d) => d.day),
                  },
                ]}
                yAxis={[
                  {
                    valueFormatter: (v) => `₹${Math.round(v / 1000)}k`,
                  },
                ]}
                series={[
                  {
                    data: WEEKLY_SALES_DATA.map((d) => d.sales),
                    label: 'Sales (₹)',
                    color: '#800000',
                  },
                ]}
                height={270}
                margin={{ left: 52, right: 16, top: 20, bottom: 28 }}
                borderRadius={4}
              />
            </Box>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Box>
                <Typography variant="h6" sx={{ fontSize: '0.96rem' }}>
                  Monthly Revenue
                </Typography>
                <Typography variant="caption" sx={{ color: '#6B6262' }}>
                  Jan – Dec revenue & margin
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate('/reports')}>
                View reports
              </Button>
            </Box>
            <Box sx={{ width: '100%', height: 275 }}>
              <LineChart
                grid={{ horizontal: true }}
                xAxis={[
                  {
                    scaleType: 'point',
                    data: MONTHLY_REVENUE_DATA.map((d) => d.month),
                  },
                ]}
                yAxis={[
                  {
                    valueFormatter: (v) => `₹${v}k`,
                  },
                ]}
                series={[
                  {
                    data: MONTHLY_REVENUE_DATA.map((d) => Math.round(d.revenue / 1000)),
                    label: 'Revenue (₹K)',
                    color: '#800000',
                    area: true,
                    showMark: true,
                  },
                  {
                    data: MONTHLY_REVENUE_DATA.map((d) => Math.round(d.profit / 1000)),
                    label: 'Margin (₹K)',
                    color: '#5C001F',
                    showMark: false,
                  },
                ]}
                height={270}
                margin={{ left: 56, right: 18, top: 24, bottom: 28 }}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Recent Orders Table & Top Selling Products */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
          gap: 2.5,
        }}
      >
        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '0.96rem' }}>
                Recent Orders
              </Typography>
              <Button size="small" onClick={() => navigate('/orders')}>
                All orders
              </Button>
            </Box>
            <Box sx={{ height: 356, width: '100%' }}>
              <DataGrid
                rows={orders}
                columns={recentOrdersColumns}
                rowHeight={52}
                paginationModel={ordersPagination}
                onPaginationModelChange={setOrdersPagination}
                pageSizeOptions={[5, 10]}
                disableRowSelectionOnClick
                onRowClick={() => navigate('/orders')}
                sx={{ cursor: 'pointer' }}
              />
            </Box>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '0.96rem' }}>
                Top Selling Products
              </Typography>
              <Button size="small" onClick={() => navigate('/products')}>
                All products
              </Button>
            </Box>

            <Stack divider={<Divider sx={{ borderColor: '#F2EFEF' }} />} spacing={1.5}>
              {topSellingProducts.map((product, index) => {
                const sellingPrice = getDiscountedPrice(product.price, product.discount);
                return (
                  <Box
                    key={product.id}
                    sx={{
                      pt: index === 0 ? 0 : 0.75,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <GroceryImage
                      src={product.image}
                      alt={product.name}
                      width={42}
                      height={42}
                      borderRadius="8px"
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.84rem' }} noWrap>
                        {product.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#6B6262' }}>
                        {categoryNameMap[product.categoryId] || 'Grocery'} · {formatCurrency(sellingPrice)}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700, color: '#5C001F' }}>
                        {product.salesCount} sold
                      </Typography>
                      <Typography variant="caption" className="tabular-nums" sx={{ color: '#6B6262' }}>
                        {formatCurrency(product.salesCount * sellingPrice)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;
