import React, { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Chip,
  Button,
  Divider,
  Stack,
} from '@mui/material';
import { BarChart, LineChart, PieChart } from '@mui/x-charts';
import { DataGrid } from '@mui/x-data-grid';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import GroceryImage from '../components/common/GroceryImage';
import { DAILY_SALES_TREND, MONTHLY_REVENUE_DATA } from '../data/mockData';
import { formatCurrency, formatNumber, getDiscountedPrice } from '../utils/formatters';

const Reports = () => {
  const { products, categories, orders, showToast } = useAdmin();
  const [salesView, setSalesView] = useState('monthly');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  const [hoveredCard, setHoveredCard] = useState(null);
  const activeCard = hoveredCard || 'revenue';

  const analytics = useMemo(() => {
    const annualRevenue = MONTHLY_REVENUE_DATA.reduce((sum, m) => sum + m.revenue, 0);
    const annualOrders = MONTHLY_REVENUE_DATA.reduce((sum, m) => sum + m.orders, 0);
    const avgOrderValue = Math.round(annualRevenue / (annualOrders || 1));

    const orderStatusBreakdown = [
      { id: 0, label: 'Delivered', value: orders.filter((o) => o.status === 'Delivered').length, color: '#3730A3' },
      { id: 1, label: 'Out for Delivery', value: orders.filter((o) => o.status === 'Out for Delivery').length, color: '#0369A1' },
      { id: 2, label: 'Processing', value: orders.filter((o) => o.status === 'Processing').length, color: '#B45309' },
      { id: 3, label: 'New', value: orders.filter((o) => o.status === 'New').length, color: '#800000' },
      { id: 4, label: 'Cancelled', value: orders.filter((o) => o.status === 'Cancelled').length, color: '#991B1B' },
    ].filter((item) => item.value > 0);

    const categoryMap = {};
    categories.forEach((c) => {
      categoryMap[c.id] = c.name;
    });

    const bestSellingRows = [...products]
      .sort((a, b) => b.salesCount - a.salesCount)
      .map((p) => {
        const netPrice = getDiscountedPrice(p.price, p.discount);
        return {
          ...p,
          categoryName: categoryMap[p.categoryId] || 'Grocery',
          netPrice,
          grossRevenue: netPrice * p.salesCount,
        };
      });

    return {
      annualRevenue,
      annualOrders,
      avgOrderValue,
      orderStatusBreakdown,
      bestSellingRows,
    };
  }, [products, categories, orders]);

  const handleExportReport = () => {
    const headers = ['SKU,Product,Category,Unit Price,Units Sold,Revenue'];
    const lines = analytics.bestSellingRows.map(
      (r) => `"${r.sku}","${r.name}","${r.categoryName}",${r.netPrice},${r.salesCount},${r.grossRevenue}`
    );
    const csv = [...headers, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'store-sales-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Sales report exported as CSV.', 'success');
  };

  const bestSellingColumns = [
    {
      field: 'name',
      headerName: 'Product',
      flex: 1.5,
      minWidth: 230,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <GroceryImage src={params.row.image} alt={params.row.name} width={38} height={38} borderRadius="8px" />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
              {params.row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {params.row.sku}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { field: 'categoryName', headerName: 'Category', flex: 1, minWidth: 150 },
    {
      field: 'netPrice',
      headerName: 'Selling Price',
      width: 120,
      renderCell: (params) => formatCurrency(params.value),
    },
    {
      field: 'salesCount',
      headerName: 'Units Sold',
      width: 115,
      renderCell: (params) => (
        <Chip
          label={`${formatNumber(params.value)} units`}
          size="small"
          sx={{ bgcolor: '#FDF2F2', color: '#800000', fontWeight: 600 }}
        />
      ),
    },
    {
      field: 'grossRevenue',
      headerName: 'Total Revenue',
      width: 140,
      renderCell: (params) => (
        <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700, color: '#5C001F' }}>
          {formatCurrency(params.value)}
        </Typography>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Daily and monthly sales, order breakdown, and top products."
        breadcrumbs={[{ label: 'Reports & Analytics' }]}
        action={
          <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={handleExportReport}>
            Export CSV
          </Button>
        }
      />

      <Box
        onMouseLeave={() => setHoveredCard(null)}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <StatCard
          highlight={activeCard === 'revenue'}
          onMouseEnter={() => setHoveredCard('revenue')}
          title="Annual Gross Revenue"
          value={formatCurrency(analytics.annualRevenue)}
          subtitle="Jan – Dec cumulative revenue"
          trend="+21.4%"
        />
        <StatCard
          highlight={activeCard === 'orders'}
          onMouseEnter={() => setHoveredCard('orders')}
          title="Annual Order Volume"
          value={formatNumber(analytics.annualOrders)}
          subtitle="Completed orders"
          trend="+15.2%"
        />
        <StatCard
          highlight={activeCard === 'aov'}
          onMouseEnter={() => setHoveredCard('aov')}
          title="Avg Order Value (AOV)"
          value={formatCurrency(analytics.avgOrderValue)}
          subtitle="Average basket value"
          trend="+₹32"
        />
        <StatCard
          highlight={activeCard === 'delivery'}
          onMouseEnter={() => setHoveredCard('delivery')}
          title="Median Delivery Time"
          value="9.4 mins"
          subtitle="On-time delivery rate 98.2%"
        />
      </Box>

      {/* Daily vs Monthly Sales & Order Analytics */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '8fr 4fr' },
          gap: 2.5,
          mb: 3,
        }}
      >
        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { sm: 'center' },
                gap: 1,
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontSize: '0.98rem' }}>
                  {salesView === 'daily' ? 'Daily Sales (Dec 01 – Dec 07)' : 'Monthly Revenue & Net Margin'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Toggle between 7-day sales and 12-month revenue
                </Typography>
              </Box>
              <Tabs
                value={salesView}
                onChange={(_, v) => setSalesView(v)}
                sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5 } }}
              >
                <Tab value="daily" label="Daily Sales" />
                <Tab value="monthly" label="Monthly Sales" />
              </Tabs>
            </Box>

            {salesView === 'daily' ? (
              <BarChart
                grid={{ horizontal: true }}
                xAxis={[{ scaleType: 'band', data: DAILY_SALES_TREND.map((d) => d.date) }]}
                yAxis={[{ valueFormatter: (v) => `₹${Math.round(v / 1000)}k` }]}
                series={[
                  {
                    data: DAILY_SALES_TREND.map((d) => d.sales),
                    label: 'Daily Sales (₹)',
                    color: '#800000',
                  },
                ]}
                height={295}
                margin={{ left: 54, right: 18, top: 20, bottom: 28 }}
                borderRadius={4}
              />
            ) : (
              <LineChart
                grid={{ horizontal: true }}
                xAxis={[{ scaleType: 'point', data: MONTHLY_REVENUE_DATA.map((m) => m.month) }]}
                yAxis={[{ valueFormatter: (v) => `₹${v}k` }]}
                series={[
                  {
                    data: MONTHLY_REVENUE_DATA.map((m) => Math.round(m.revenue / 1000)),
                    label: 'Revenue (₹K)',
                    color: '#800000',
                    area: true,
                  },
                  {
                    data: MONTHLY_REVENUE_DATA.map((m) => Math.round(m.profit / 1000)),
                    label: 'Net Margin (₹K)',
                    color: '#5C001F',
                  },
                ]}
                height={295}
                margin={{ left: 54, right: 18, top: 20, bottom: 28 }}
              />
            )}
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="h6" sx={{ fontSize: '0.98rem' }}>
              Order Status Mix
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Breakdown across active and completed orders
            </Typography>
            <Box sx={{ width: '100%', maxWidth: 260, mx: 'auto', display: 'flex', justifyContent: 'center', mt: 1 }}>
              <PieChart
                hideLegend
                series={[
                  {
                    data: analytics.orderStatusBreakdown,
                    innerRadius: 48,
                    outerRadius: 88,
                    paddingAngle: 2,
                    cornerRadius: 4,
                  },
                ]}
                height={220}
              />
            </Box>
            <Divider sx={{ my: 1.25 }} />
            <Stack spacing={0.8}>
              {analytics.orderStatusBreakdown.map((item) => (
                <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 9, height: 9, borderRadius: '3px', bgcolor: item.color }} />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {item.label}
                    </Typography>
                  </Box>
                  <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 700 }}>
                    {item.value} orders
                  </Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Best Selling Products Table */}
      <Card className="admin-card">
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontSize: '0.98rem', mb: 0.3 }}>
            Best-Selling Grocery Products
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
            Ranked by total units sold and revenue contribution
          </Typography>
          <Box sx={{ height: 400, width: '100%' }}>
            <DataGrid
              rows={analytics.bestSellingRows}
              columns={bestSellingColumns}
              rowHeight={56}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              pageSizeOptions={[5, 10, 18]}
              disableRowSelectionOnClick
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Reports;
