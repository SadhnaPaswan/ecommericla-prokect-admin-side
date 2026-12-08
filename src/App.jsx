import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import { AdminProvider } from './context/AdminContext';
import AdminLayout from './components/layout/AdminLayout';

import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Subcategories from './pages/Subcategories';
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import DeliveryPartners from './pages/DeliveryPartners';
import Coupons from './pages/Coupons';
import Payments from './pages/Payments';
import Banners from './pages/Banners';
import Reports from './pages/Reports';
import AdminProfile from './pages/AdminProfile';
import Settings from './pages/Settings';

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AdminProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/subcategories" element={<Subcategories />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/delivery-partners" element={<DeliveryPartners />} />
              <Route path="/coupons" element={<Coupons />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/banners" element={<Banners />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/profile" element={<AdminProfile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AdminProvider>
    </ThemeProvider>
  );
};

export default App;
