import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  Stack,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';

const SettingsForm = ({ settings, updateSettings, resetDemoData }) => {
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.storeName.trim()) next.storeName = 'Store name is required';
    if (!form.supportEmail.includes('@')) next.supportEmail = 'Valid support email required';
    if (Number(form.deliveryFee) < 0) next.deliveryFee = 'Delivery fee cannot be negative';
    if (Number(form.expressSlaMinutes) < 5) next.expressSlaMinutes = 'SLA must be at least 5 mins';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateSettings({
      ...form,
      deliveryFee: Number(form.deliveryFee),
      freeDeliveryAbove: Number(form.freeDeliveryAbove),
      expressSlaMinutes: Number(form.expressSlaMinutes),
      taxPercent: Number(form.taxPercent),
      lowStockThreshold: Number(form.lowStockThreshold),
    });
  };

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="Configure delivery fees, SLA, tax, and store alerts."
        breadcrumbs={[{ label: 'Settings' }]}
        action={
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltRoundedIcon />}
            onClick={() => setResetOpen(true)}
          >
            Reset All Demo Data
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSave}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
            gap: 2.5,
          }}
        >
          <Card className="admin-card">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 2 }}>
                General Store & Checkout Configuration
              </Typography>
              <Stack spacing={2.2}>
                <TextField
                  fullWidth
                  size="small"
                  label="Storefront Brand Name *"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  error={Boolean(errors.storeName)}
                  helperText={errors.storeName}
                />

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Operations Support Email *"
                    value={form.supportEmail}
                    onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                    error={Boolean(errors.supportEmail)}
                    helperText={errors.supportEmail}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="Helpline Number"
                    value={form.supportPhone}
                    onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                  />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Delivery Fee (₹)"
                    value={form.deliveryFee}
                    onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
                    error={Boolean(errors.deliveryFee)}
                    helperText={errors.deliveryFee}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Free Delivery Above (₹)"
                    value={form.freeDeliveryAbove}
                    onChange={(e) => setForm({ ...form, freeDeliveryAbove: e.target.value })}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Express SLA (Minutes)"
                    value={form.expressSlaMinutes}
                    onChange={(e) => setForm({ ...form, expressSlaMinutes: e.target.value })}
                    error={Boolean(errors.expressSlaMinutes)}
                    helperText={errors.expressSlaMinutes}
                  />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Default GST / Tax (%)"
                    value={form.taxPercent}
                    onChange={(e) => setForm({ ...form, taxPercent: e.target.value })}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Default Low Stock Threshold"
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  />
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
                  <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon />}>
                    Save Settings
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card className="admin-card" sx={{ height: 'fit-content' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 2 }}>
                Automation & Alert Controls
              </Typography>
              <Stack divider={<Divider />} spacing={1.5}>
                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.autoAssignRider}
                        onChange={(e) => setForm({ ...form, autoAssignRider: e.target.checked })}
                      />
                    }
                    label={<Typography variant="body2" sx={{ fontWeight: 700 }}>Auto-Assign Nearest Rider</Typography>}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pl: 6 }}>
                    Automatically dispatches available delivery partners within 1.5 km.
                  </Typography>
                </Box>

                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.lowStockAlerts}
                        onChange={(e) => setForm({ ...form, lowStockAlerts: e.target.checked })}
                      />
                    }
                    label={<Typography variant="body2" sx={{ fontWeight: 700 }}>Low Stock Push Alerts</Typography>}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pl: 6 }}>
                    Trigger dashboard alerts when SKUs fall below reorder level.
                  </Typography>
                </Box>

                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.emailAlerts}
                        onChange={(e) => setForm({ ...form, emailAlerts: e.target.checked })}
                      />
                    }
                    label={<Typography variant="body2" sx={{ fontWeight: 700 }}>Daily Summary Digest</Typography>}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pl: 6 }}>
                    Compile end-of-day sales and refund summaries.
                  </Typography>
                </Box>

                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={form.maintenanceMode}
                        onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
                      />
                    }
                    label={<Typography variant="body2" sx={{ fontWeight: 700, color: '#991B1B' }}>Storefront Maintenance Mode</Typography>}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pl: 6 }}>
                    Pause incoming consumer orders during dark store restocking.
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Demo Data"
        message="Restore all products, orders, categories, banners, coupons, and settings to the original dummy dataset?"
        confirmText="Restore Defaults"
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
      />
    </Box>
  );
};

const Settings = () => {
  const { settings, updateSettings, resetDemoData, resetVersion } = useAdmin();
  return (
    <SettingsForm
      key={resetVersion}
      settings={settings}
      updateSettings={updateSettings}
      resetDemoData={resetDemoData}
    />
  );
};

export default Settings;
