import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_SUBCATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_ORDERS,
  INITIAL_COUPONS,
  INITIAL_PAYMENTS,
  INITIAL_BANNERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ADMIN_PROFILE,
  INITIAL_SETTINGS,
  INITIAL_STOCK_LOGS,
} from '../data/mockData';

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [subcategories, setSubcategories] = useState(INITIAL_SUBCATEGORIES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [deliveryPartners, setDeliveryPartners] = useState(INITIAL_DELIVERY_PARTNERS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [adminProfile, setAdminProfile] = useState(INITIAL_ADMIN_PROFILE);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [stockLogs, setStockLogs] = useState(INITIAL_STOCK_LOGS);
  const [resetVersion, setResetVersion] = useState(0);

  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const showToast = useCallback((message, severity = 'info') => {
    setToast({ open: true, message, severity });
  }, []);

  const closeToast = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }));
  }, []);

  // Products CRUD
  const addProduct = (productData) => {
    const newProduct = {
      ...productData,
      id: `prd-${Date.now().toString().slice(-5)}`,
      salesCount: 0,
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Product "${newProduct.name}" added successfully.`, 'success');
  };

  const updateProduct = (id, updatedData) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedData } : item))
    );
    showToast('Product updated successfully.', 'success');
  };

  const deleteProduct = (id) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((item) => item.id !== id));
    showToast(`Product "${target?.name || id}" deleted.`, 'warning');
  };

  const formatLogTimestamp = () => {
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10);
    const timePart = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart} ${timePart}`;
  };

  const updateProductStock = (id, newStock, reorderLevel) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const nextQty = Number(newStock);
    const diff = nextQty - target.stock;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: nextQty,
              ...(reorderLevel !== undefined ? { reorderLevel: Number(reorderLevel) } : {}),
            }
          : item
      )
    );

    if (diff !== 0) {
      const logEntry = {
        id: `log-${Date.now().toString().slice(-6)}`,
        timestamp: formatLogTimestamp(),
        productId: target.id,
        productName: target.name,
        sku: target.sku,
        barcode: target.barcode || '—',
        operation: diff > 0 ? 'Adjust +' : 'Adjust -',
        quantity: Math.abs(diff),
        previousStock: target.stock,
        newStock: nextQty,
        reason: 'Manual stock count update',
        performedBy: adminProfile.fullName,
      };
      setStockLogs((prev) => [logEntry, ...prev]);
    }
    showToast('Inventory stock updated.', 'success');
  };

  const adjustProductStock = ({
    productId,
    operation,
    quantity,
    reason = '',
    reorderLevel,
  }) => {
    const target = products.find((p) => p.id === productId);
    if (!target) {
      return { ok: false, message: 'Product not found.' };
    }
    if (target.status !== 'Active') {
      showToast(`"${target.name}" is inactive. Activate it before updating stock.`, 'warning');
      return { ok: false, message: 'Product is inactive.' };
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      return { ok: false, message: 'Please enter a valid quantity (min 1).' };
    }

    const isSubtraction = operation === 'stock_out' || operation === 'adjust_remove';
    if (isSubtraction && qty > target.stock) {
      const msg = `Insufficient stock! Only ${target.stock} units available.`;
      showToast(msg, 'error');
      return { ok: false, message: msg };
    }

    const nextStock = isSubtraction ? target.stock - qty : target.stock + qty;
    const opLabels = {
      stock_in: 'Stock In',
      stock_out: 'Stock Out',
      adjust_add: 'Adjust +',
      adjust_remove: 'Adjust -',
    };
    const defaultReasons = {
      stock_in: 'Supplier stock received',
      stock_out: 'Order / dispatch stock out',
      adjust_add: 'Audit surplus addition',
      adjust_remove: 'Damage / audit write-off',
    };

    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? {
              ...item,
              stock: nextStock,
              ...(reorderLevel !== undefined ? { reorderLevel: Number(reorderLevel) } : {}),
            }
          : item
      )
    );

    const logEntry = {
      id: `log-${Date.now().toString().slice(-6)}`,
      timestamp: formatLogTimestamp(),
      productId: target.id,
      productName: target.name,
      sku: target.sku,
      barcode: target.barcode || '—',
      operation: opLabels[operation] || 'Adjust +',
      quantity: qty,
      previousStock: target.stock,
      newStock: nextStock,
      reason: reason.trim() || defaultReasons[operation] || 'Stock adjustment',
      performedBy: adminProfile.fullName,
    };

    setStockLogs((prev) => [logEntry, ...prev]);

    const verb = isSubtraction ? 'decreased' : 'increased';
    showToast(
      `${target.sku} stock ${verb} by ${qty}. New stock: ${nextStock}`,
      'success'
    );

    return { ok: true, newStock: nextStock, logEntry };
  };

  // Categories CRUD
  const addCategory = (catData) => {
    const newCat = {
      ...catData,
      id: `cat-${Date.now().toString().slice(-5)}`,
      slug: catData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };
    setCategories((prev) => [newCat, ...prev]);
    showToast(`Category "${newCat.name}" created.`, 'success');
  };

  const updateCategory = (id, updatedData) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updatedData } : cat))
    );
    showToast('Category updated.', 'success');
  };

  const deleteCategory = (id) => {
    const target = categories.find((c) => c.id === id);
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    showToast(`Category "${target?.name || id}" removed.`, 'warning');
  };

  // Subcategories CRUD
  const addSubcategory = (subData) => {
    const newSub = {
      ...subData,
      id: `sub-${Date.now().toString().slice(-5)}`,
    };
    setSubcategories((prev) => [newSub, ...prev]);
    showToast(`Subcategory "${newSub.name}" added.`, 'success');
  };

  const updateSubcategory = (id, updatedData) => {
    setSubcategories((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, ...updatedData } : sub))
    );
    showToast('Subcategory updated.', 'success');
  };

  const deleteSubcategory = (id) => {
    const target = subcategories.find((s) => s.id === id);
    setSubcategories((prev) => prev.filter((sub) => sub.id !== id));
    showToast(`Subcategory "${target?.name || id}" removed.`, 'warning');
  };

  // Orders Actions
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: newStatus,
              deliveryEta:
                newStatus === 'Delivered'
                  ? 'Delivered in 9 mins'
                  : newStatus === 'Cancelled'
                  ? 'Cancelled'
                  : order.deliveryEta,
              paymentStatus: newStatus === 'Cancelled' ? 'Refunded' : order.paymentStatus,
            }
          : order
      )
    );
    if (newStatus === 'Cancelled') {
      setPayments((prev) =>
        prev.map((pay) =>
          pay.orderId === orderId ? { ...pay, status: 'Refunded' } : pay
        )
      );
    }
    showToast(`Order ${orderId} marked as "${newStatus}".`, 'success');
  };

  const assignDeliveryPartner = (orderId, partnerId) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, deliveryPartnerId: partnerId } : order
      )
    );
    const partner = deliveryPartners.find((p) => p.id === partnerId);
    showToast(
      partner
        ? `Assigned ${partner.name} to order ${orderId}.`
        : `Updated delivery partner for ${orderId}.`,
      'success'
    );
  };

  // Delivery Partners CRUD
  const addPartner = (partnerData) => {
    const newPartner = {
      ...partnerData,
      id: `dp-${Date.now().toString().slice(-5)}`,
      rating: 4.8,
      assignedOrders: 0,
      completedToday: 0,
    };
    setDeliveryPartners((prev) => [newPartner, ...prev]);
    showToast(`Partner "${newPartner.name}" onboarded.`, 'success');
  };

  const updatePartner = (id, updatedData) => {
    setDeliveryPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedData } : p))
    );
    showToast('Delivery partner details updated.', 'success');
  };

  const deletePartner = (id) => {
    const target = deliveryPartners.find((p) => p.id === id);
    setDeliveryPartners((prev) => prev.filter((p) => p.id !== id));
    showToast(`Partner "${target?.name || id}" removed.`, 'warning');
  };

  const togglePartnerActive = (id) => {
    setDeliveryPartners((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextActive = !p.isActive;
        return {
          ...p,
          isActive: nextActive,
          deliveryStatus: nextActive ? 'Available' : 'Offline',
        };
      })
    );
    showToast('Partner availability status updated.', 'info');
  };

  // Coupons CRUD
  const addCoupon = (couponData) => {
    const newCoupon = {
      ...couponData,
      id: `cpn-${Date.now().toString().slice(-5)}`,
      code: couponData.code.toUpperCase().trim(),
      usageCount: 0,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    showToast(`Coupon "${newCoupon.code}" created.`, 'success');
  };

  const updateCoupon = (id, updatedData) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...updatedData,
              code: (updatedData.code || c.code).toUpperCase().trim(),
            }
          : c
      )
    );
    showToast('Coupon updated.', 'success');
  };

  const deleteCoupon = (id) => {
    const target = coupons.find((c) => c.id === id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    showToast(`Coupon "${target?.code || id}" deleted.`, 'warning');
  };

  const toggleCouponStatus = (id) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' }
          : c
      )
    );
    showToast('Coupon status updated.', 'info');
  };

  // Payments Actions
  const processRefund = (paymentId) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'Refunded' } : p))
    );
    showToast(`Refund processed for transaction ${paymentId}.`, 'success');
  };

  // Banners CRUD
  const addBanner = (bannerData) => {
    const newBanner = {
      ...bannerData,
      id: `ban-${Date.now().toString().slice(-5)}`,
      clicks: 0,
    };
    setBanners((prev) => [newBanner, ...prev]);
    showToast(`Banner "${newBanner.title}" published.`, 'success');
  };

  const updateBanner = (id, updatedData) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updatedData } : b))
    );
    showToast('Banner updated.', 'success');
  };

  const deleteBanner = (id) => {
    const target = banners.find((b) => b.id === id);
    setBanners((prev) => prev.filter((b) => b.id !== id));
    showToast(`Banner "${target?.title || id}" deleted.`, 'warning');
  };

  const toggleBannerStatus = (id) => {
    setBanners((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' }
          : b
      )
    );
    showToast('Banner visibility updated.', 'info');
  };

  const reorderBanners = (sourceId, targetId) => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    setBanners((prev) => {
      const sorted = [...prev].sort((a, b) => a.priority - b.priority);
      const fromIdx = sorted.findIndex((b) => b.id === sourceId);
      const toIdx = sorted.findIndex((b) => b.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = sorted.splice(fromIdx, 1);
      sorted.splice(toIdx, 0, moved);
      return sorted.map((item, idx) => ({ ...item, priority: idx + 1 }));
    });
    showToast('Banner slot order updated.', 'success');
  };

  // Notifications
  const markNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read.', 'info');
  };

  // Profile & Settings
  const updateAdminProfile = (profileData) => {
    const initials = profileData.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
    setAdminProfile((prev) => ({
      ...prev,
      ...profileData,
      avatarInitials: initials || prev.avatarInitials,
    }));
    showToast('Admin profile updated successfully.', 'success');
  };

  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    showToast('Store settings saved locally.', 'success');
  };

  const resetDemoData = () => {
    setCategories(INITIAL_CATEGORIES);
    setSubcategories(INITIAL_SUBCATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setCustomers(INITIAL_CUSTOMERS);
    setDeliveryPartners(INITIAL_DELIVERY_PARTNERS);
    setOrders(INITIAL_ORDERS);
    setCoupons(INITIAL_COUPONS);
    setPayments(INITIAL_PAYMENTS);
    setBanners(INITIAL_BANNERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAdminProfile(INITIAL_ADMIN_PROFILE);
    setSettings(INITIAL_SETTINGS);
    setStockLogs(INITIAL_STOCK_LOGS);
    setGlobalSearch('');
    setResetVersion((v) => v + 1);
    showToast('Demo dataset restored to initial state.', 'info');
  };

  return (
    <AdminContext.Provider
      value={{
        categories,
        subcategories,
        products,
        customers,
        deliveryPartners,
        orders,
        coupons,
        payments,
        banners,
        notifications,
        adminProfile,
        settings,
        stockLogs,
        resetVersion,
        globalSearch,
        setGlobalSearch,
        toast,
        showToast,
        closeToast,
        addProduct,
        updateProduct,
        deleteProduct,
        updateProductStock,
        adjustProductStock,
        addCategory,
        updateCategory,
        deleteCategory,
        addSubcategory,
        updateSubcategory,
        deleteSubcategory,
        updateOrderStatus,
        assignDeliveryPartner,
        addPartner,
        updatePartner,
        deletePartner,
        togglePartnerActive,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        toggleCouponStatus,
        processRefund,
        addBanner,
        updateBanner,
        deleteBanner,
        toggleBannerStatus,
        reorderBanners,
        markNotificationRead,
        markAllNotificationsRead,
        updateAdminProfile,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
};
