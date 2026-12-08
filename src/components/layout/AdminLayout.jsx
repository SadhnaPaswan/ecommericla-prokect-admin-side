import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Divider,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Popover,
  InputBase,
  Snackbar,
  Alert,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DoneAllOutlinedIcon from '@mui/icons-material/DoneAllOutlined';
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined';
import { useAdmin } from '../../context/AdminContext';

const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 68;

const NAV_GROUPS = [
  [
    { label: 'Dashboard', path: '/', icon: <DashboardOutlinedIcon /> },
    { label: 'Reports & Analytics', path: '/reports', icon: <BarChartOutlinedIcon /> },
  ],
  [
    { label: 'Products', path: '/products', icon: <Inventory2OutlinedIcon /> },
    { label: 'Categories', path: '/categories', icon: <CategoryOutlinedIcon /> },
    { label: 'Subcategories', path: '/subcategories', icon: <AccountTreeOutlinedIcon /> },
    { label: 'Inventory', path: '/inventory', icon: <WarehouseOutlinedIcon /> },
  ],
  [
    { label: 'Orders', path: '/orders', icon: <ShoppingBagOutlinedIcon /> },
    { label: 'Customers', path: '/customers', icon: <PeopleOutlineOutlinedIcon /> },
    { label: 'Delivery Partners', path: '/delivery-partners', icon: <LocalShippingOutlinedIcon /> },
  ],
  [
    { label: 'Coupons & Discounts', path: '/coupons', icon: <LocalOfferOutlinedIcon /> },
    { label: 'Payments & Refunds', path: '/payments', icon: <AccountBalanceWalletOutlinedIcon /> },
    { label: 'Banner Management', path: '/banners', icon: <CollectionsOutlinedIcon /> },
  ],
  [
    { label: 'Admin Profile', path: '/profile', icon: <PersonOutlineOutlinedIcon /> },
    { label: 'Settings', path: '/settings', icon: <SettingsOutlinedIcon /> },
  ],
];

const ALL_PAGES = NAV_GROUPS.flat();

const AdminLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();

  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    adminProfile,
    settings,
    globalSearch,
    setGlobalSearch,
    toast,
    closeToast,
    resetDemoData,
  } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentDrawerWidth = isMobile
    ? DRAWER_WIDTH
    : collapsed
    ? COLLAPSED_WIDTH
    : DRAWER_WIDTH;

  const quickSearchMatches = globalSearch.trim()
    ? ALL_PAGES.filter((page) =>
        page.label.toLowerCase().includes(globalSearch.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #EAEAEA',
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          height: 64,
          px: collapsed && !isMobile ? 1 : 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
          borderBottom: '1px solid #EAEAEA',
          backgroundColor: '#5C001F',
          color: '#FFFFFF',
        }}
      >
        <Box
          onClick={() => handleNavigate('/')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          {(!collapsed || isMobile) ? (
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: '#FFFFFF',
                fontSize: '1.05rem',
                letterSpacing: '-0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              {settings.storeName}
            </Typography>
          ) : (
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 800, color: '#FFFFFF', fontSize: '1rem' }}
            >
              {(settings.storeName || 'F')[0]}
            </Typography>
          )}
        </Box>

        {!isMobile && !collapsed && (
          <IconButton
            size="small"
            onClick={() => setCollapsed(true)}
            sx={{
              color: 'rgba(255,255,255,0.85)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' },
            }}
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {!isMobile && collapsed && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 0.75, borderBottom: '1px solid #F2EFEF' }}>
          <IconButton
            size="small"
            onClick={() => setCollapsed(false)}
            sx={{ color: '#5C001F', '&:hover': { bgcolor: '#FDF2F2' } }}
          >
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1.25, px: collapsed && !isMobile ? 0.9 : 1.25 }}>
        {NAV_GROUPS.map((group, idx) => (
          <Box key={idx}>
            <List disablePadding>
              {group.map((item) => {
                const isActive = location.pathname === item.path;

                const button = (
                  <ListItemButton
                    key={item.path}
                    className="sidebar-nav-item"
                    onClick={() => handleNavigate(item.path)}
                    sx={{
                      borderRadius: '7px',
                      mb: 0.25,
                      px: collapsed && !isMobile ? 1 : 1.25,
                      py: 0.65,
                      justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
                      backgroundColor: isActive ? '#FDF2F2' : 'transparent',
                      color: isActive ? '#800000' : '#3E3838',
                      '&:hover': {
                        backgroundColor: isActive ? '#FAE7E8' : '#F8F5F5',
                        color: '#800000',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: collapsed && !isMobile ? 0 : 30,
                        color: isActive ? '#800000' : '#736A6A',
                        '& svg': { fontSize: 18 },
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {(!collapsed || isMobile) && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: '0.835rem',
                          fontWeight: isActive ? 600 : 500,
                          noWrap: true,
                        }}
                      />
                    )}
                  </ListItemButton>
                );

                return collapsed && !isMobile ? (
                  <Tooltip key={item.path} title={item.label} placement="right" arrow>
                    {button}
                  </Tooltip>
                ) : (
                  button
                );
              })}
            </List>
            {idx < NAV_GROUPS.length - 1 && (
              <Divider sx={{ my: 0.85, borderColor: '#F0ECEC' }} />
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8F6F6' }}>
      {/* Top Navbar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${currentDrawerWidth}px)` },
          ml: { md: `${currentDrawerWidth}px` },
          backgroundColor: '#FFFFFF',
          color: '#252525',
          borderBottom: '1px solid #EAEAEA',
          transition: 'width 0.2s ease, margin 0.2s ease',
          zIndex: (t) => t.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ height: 64, minHeight: '64px !important', px: { xs: 1.5, sm: 3 }, justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1, minWidth: 0 }}>
            {isMobile && (
              <IconButton
                onClick={() => setMobileOpen(true)}
                sx={{ color: '#5C001F', border: '1px solid #EAEAEA', borderRadius: '8px', flexShrink: 0 }}
              >
                <MenuIcon fontSize="small" />
              </IconButton>
            )}

            {/* Command Search Bar */}
            <Box sx={{ position: 'relative', flex: 1, minWidth: 0, maxWidth: 400 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 1.25,
                  py: 0.45,
                  borderRadius: '8px',
                  backgroundColor: '#F8F6F6',
                  border: searchFocused ? '1px solid #800000' : '1px solid #EAEAEA',
                  transition: 'border-color 0.16s ease, background-color 0.16s ease',
                }}
              >
                <SearchIcon sx={{ color: '#8C7E7E', fontSize: 18, mr: 1 }} />
                <InputBase
                  placeholder="Search pages..."
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  sx={{ fontSize: '0.84rem', flex: 1, color: '#252525' }}
                />
                {globalSearch && (
                  <IconButton size="small" onClick={() => setGlobalSearch('')} sx={{ p: 0.25 }}>
                    <CloseOutlinedIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                )}
              </Box>

              {searchFocused && quickSearchMatches.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    right: 0,
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #EAEAEA',
                    boxShadow: '0 10px 26px rgba(16, 24, 40, 0.1)',
                    zIndex: 1300,
                    overflow: 'hidden',
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ px: 1.5, py: 0.75, display: 'block', color: '#8C7E7E', fontWeight: 600 }}
                  >
                    Pages
                  </Typography>
                  {quickSearchMatches.map((page) => (
                    <MenuItem
                      key={page.path}
                      onMouseDown={() => {
                        handleNavigate(page.path);
                        setGlobalSearch('');
                      }}
                      sx={{ gap: 1.25, py: 0.9, fontSize: '0.84rem' }}
                    >
                      <Box sx={{ color: '#800000', display: 'flex', '& svg': { fontSize: 18 } }}>{page.icon}</Box>
                      {page.label}
                    </MenuItem>
                  ))}
                </Box>
              )}
            </Box>
          </Box>

          {/* Right Navbar Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 } }}>
            <Tooltip title="Notifications">
              <IconButton
                onClick={(e) => setNotifAnchor(e.currentTarget)}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '8px',
                  border: '1px solid #EAEAEA',
                  color: '#4B4545',
                  '&:hover': { bgcolor: '#FDF2F2', borderColor: '#D6B8BB', color: '#800000' },
                }}
              >
                <Badge badgeContent={unreadCount} color="primary">
                  <NotificationsNoneOutlinedIcon sx={{ fontSize: 20 }} />
                </Badge>
              </IconButton>
            </Tooltip>

            <Box
              onClick={(e) => setProfileAnchor(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                pl: 0.6,
                pr: 1,
                py: 0.45,
                borderRadius: '8px',
                border: '1px solid #EAEAEA',
                cursor: 'pointer',
                backgroundColor: '#FFFFFF',
                transition: 'border-color 0.16s ease, background-color 0.16s ease',
                '&:hover': {
                  backgroundColor: '#FAF8F8',
                  borderColor: '#D6C5C7',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  bgcolor: '#800000',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.74rem',
                  borderRadius: '6px',
                }}
              >
                {adminProfile.avatarInitials}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.15, fontSize: '0.81rem' }}>
                  {adminProfile.fullName}
                </Typography>
              </Box>
              <KeyboardArrowDownOutlinedIcon sx={{ color: '#6B6262', fontSize: 17 }} />
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Box
        component="nav"
        sx={{
          width: { md: currentDrawerWidth },
          flexShrink: { md: 0 },
          transition: 'width 0.2s ease',
        }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            open
            sx={{
              '& .MuiDrawer-paper': {
                width: currentDrawerWidth,
                boxSizing: 'border-box',
                transition: 'width 0.2s ease',
                overflowX: 'hidden',
                borderRight: '1px solid #EAEAEA',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        )}
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          overflowX: 'hidden',
          pt: '64px',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, flex: 1, maxWidth: 1560, width: '100%', mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1,
            width: 340,
            maxWidth: '92vw',
            borderRadius: '10px',
            border: '1px solid #EAEAEA',
            boxShadow: '0 12px 30px rgba(16, 24, 40, 0.12)',
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #EAEAEA',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Notifications ({unreadCount})
          </Typography>
          <Button
            size="small"
            startIcon={<DoneAllOutlinedIcon fontSize="small" />}
            onClick={markAllNotificationsRead}
            sx={{ fontSize: '0.74rem', py: 0.25 }}
          >
            Mark read
          </Button>
        </Box>
        <List disablePadding sx={{ maxHeight: 320, overflowY: 'auto' }}>
          {notifications.map((notif) => (
            <ListItemButton
              key={notif.id}
              onClick={() => {
                markNotificationRead(notif.id);
                setNotifAnchor(null);
                navigate(notif.route);
              }}
              sx={{
                alignItems: 'flex-start',
                py: 1.2,
                px: 2,
                borderBottom: '1px solid #F3F0F0',
                backgroundColor: notif.unread ? '#FCF8F8' : '#FFFFFF',
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: notif.unread ? 600 : 500, fontSize: '0.83rem' }}>
                    {notif.title}
                  </Typography>
                  {notif.unread && (
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: '#800000',
                        flexShrink: 0,
                      }}
                    />
                  )}
                </Box>
                <Typography variant="caption" sx={{ color: '#6B6262', display: 'block', mt: 0.25 }}>
                  {notif.description}
                </Typography>
                <Typography variant="caption" sx={{ color: '#9C8F8F', fontSize: '0.68rem' }}>
                  {notif.time}
                </Typography>
              </Box>
            </ListItemButton>
          ))}
        </List>
      </Popover>

      {/* Admin Profile Dropdown Menu */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 215,
            borderRadius: '10px',
            border: '1px solid #EAEAEA',
            boxShadow: '0 10px 26px rgba(16, 24, 40, 0.1)',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.15 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {adminProfile.fullName}
          </Typography>
          <Typography variant="caption" sx={{ color: '#6B6262' }}>
            {adminProfile.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate('/profile');
          }}
          sx={{ gap: 1.25, py: 0.9, fontSize: '0.85rem' }}
        >
          <PersonOutlineOutlinedIcon fontSize="small" sx={{ color: '#800000' }} />
          Admin Profile
        </MenuItem>
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate('/settings');
          }}
          sx={{ gap: 1.25, py: 0.9, fontSize: '0.85rem' }}
        >
          <SettingsOutlinedIcon fontSize="small" sx={{ color: '#800000' }} />
          Store Settings
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            resetDemoData();
          }}
          sx={{ gap: 1.25, py: 0.9, fontSize: '0.85rem', color: '#5C001F' }}
        >
          <RestartAltOutlinedIcon fontSize="small" />
          Reset Demo Data
        </MenuItem>
      </Menu>

      {/* Global Snackbar Notifications */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3200}
        onClose={closeToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={closeToast}
          severity={toast.severity}
          variant="filled"
          sx={{
            borderRadius: '8px',
            fontWeight: 600,
            fontSize: '0.84rem',
            boxShadow: '0 8px 20px rgba(16, 24, 40, 0.18)',
            ...(toast.severity === 'success' && {
              backgroundColor: '#5C001F',
              color: '#FFFFFF',
            }),
            ...(toast.severity === 'info' && {
              backgroundColor: '#800000',
              color: '#FFFFFF',
            }),
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminLayout;
