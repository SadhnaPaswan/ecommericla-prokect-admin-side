import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Avatar,
  Divider,
  Stack,
  Chip,
} from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import LockResetRoundedIcon from '@mui/icons-material/LockResetRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';

import { useAdmin } from '../context/AdminContext';
import PageHeader from '../components/common/PageHeader';

const AdminProfileForm = ({ adminProfile, updateAdminProfile, showToast }) => {
  const [form, setForm] = useState({
    fullName: adminProfile.fullName,
    role: adminProfile.role,
    email: adminProfile.email,
    phone: adminProfile.phone,
    hubLocation: adminProfile.hubLocation,
    bio: adminProfile.bio,
  });
  const [errors, setErrors] = useState({});

  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [pwdError, setPwdError] = useState('');

  const handleProfileSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Valid email is required';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateAdminProfile(form);
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setPwdError('All password fields are required.');
      return;
    }
    if (passwords.next.length < 6) {
      setPwdError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPwdError('New password and confirmation do not match.');
      return;
    }
    setPwdError('');
    setPasswords({ current: '', next: '', confirm: '' });
    showToast('Admin password updated (simulated local state).', 'success');
  };

  return (
    <Box>
      <PageHeader
        title="Admin Profile"
        subtitle="Manage account details and password settings."
        breadcrumbs={[{ label: 'Admin Profile' }]}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '4fr 8fr' },
          gap: 2.5,
        }}
      >
        {/* Left Identity Card */}
        <Card className="admin-card" sx={{ height: 'fit-content' }}>
          <Box
            sx={{
              height: 96,
              background: 'linear-gradient(135deg, #800000 0%, #5C001F 100%)',
            }}
          />
          <CardContent sx={{ pt: 0, textAlign: 'center', px: 3, pb: 3 }}>
            <Avatar
              sx={{
                width: 82,
                height: 82,
                mx: 'auto',
                mt: -5,
                mb: 1.5,
                bgcolor: '#FFFFFF',
                color: '#800000',
                border: '4px solid #FFFFFF',
                boxShadow: '0 8px 20px rgba(92, 0, 31, 0.2)',
                fontWeight: 800,
                fontSize: '1.5rem',
              }}
            >
              {adminProfile.avatarInitials}
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {adminProfile.fullName}
            </Typography>
            <Typography variant="body2" sx={{ color: '#800000', fontWeight: 600, mb: 1 }}>
              {adminProfile.role}
            </Typography>
            <Chip
              icon={<VerifiedUserRoundedIcon sx={{ fontSize: '16px !important' }} />}
              label={adminProfile.hubLocation}
              size="small"
              sx={{ bgcolor: '#FDF2F2', color: '#5C001F', fontWeight: 600, mb: 2 }}
            />
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="body2" sx={{ color: '#6B6262', textAlign: 'left', lineHeight: 1.6 }}>
              {adminProfile.bio}
            </Typography>
          </CardContent>
        </Card>

        {/* Right Edit Forms */}
        <Stack spacing={2.5}>
          <Card className="admin-card">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 2 }}>
                Personal & Hub Details
              </Typography>
              <Box component="form" onSubmit={handleProfileSave}>
                <Stack spacing={2}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Full Name *"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      error={Boolean(errors.fullName)}
                      helperText={errors.fullName}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Admin Role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    />
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Email Address *"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      error={Boolean(errors.email)}
                      helperText={errors.email}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Phone Number *"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      error={Boolean(errors.phone)}
                      helperText={errors.phone}
                    />
                  </Box>

                  <TextField
                    fullWidth
                    size="small"
                    label="Primary Dark Store Hub"
                    value={form.hubLocation}
                    onChange={(e) => setForm({ ...form, hubLocation: e.target.value })}
                  />

                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    rows={3}
                    label="Operational Bio"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon />}>
                      Save Profile
                    </Button>
                  </Box>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card className="admin-card">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.5 }}>
                Security & Password
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Frontend-only password validation demo (no backend authentication)
              </Typography>

              <Box component="form" onSubmit={handlePasswordUpdate}>
                <Stack spacing={2}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="password"
                      label="Current Password"
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      type="password"
                      label="New Password"
                      value={passwords.next}
                      onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      type="password"
                      label="Confirm Password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    />
                  </Box>
                  {pwdError && (
                    <Typography variant="caption" sx={{ color: '#B91C1C', fontWeight: 600 }}>
                      {pwdError}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="submit" variant="outlined" startIcon={<LockResetRoundedIcon />}>
                      Update Password
                    </Button>
                  </Box>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
};

const AdminProfile = () => {
  const { adminProfile, updateAdminProfile, showToast, resetVersion } = useAdmin();
  return (
    <AdminProfileForm
      key={resetVersion}
      adminProfile={adminProfile}
      updateAdminProfile={updateAdminProfile}
      showToast={showToast}
    />
  );
};

export default AdminProfile;
