export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(Number(num || 0));
};

export const getDiscountedPrice = (price, discount = 0) => {
  const p = Number(price || 0);
  const d = Number(discount || 0);
  return Math.round(p - (p * d) / 100);
};

export const getStockStatus = (stock, reorderLevel = 15) => {
  const qty = Number(stock || 0);
  if (qty <= 0) return 'Out of Stock';
  if (qty <= reorderLevel) return 'Low Stock';
  return 'In Stock';
};

/**
 * Non-green semantic palette for badges & chips across the admin panel.
 * Brand colors remain Maroon (#800000) & Dark Maroon (#5C001F).
 */
export const STATUS_STYLES = {
  // Positive / Completed / Active -> Deep Maroon or Royal Indigo-Blue (no green)
  Active: { bg: '#FDF2F2', color: '#800000', border: '#E8C5C5' },
  Delivered: { bg: '#EEF2FF', color: '#3730A3', border: '#C7D2FE' },
  Successful: { bg: '#EEF2FF', color: '#3730A3', border: '#C7D2FE' },
  'In Stock': { bg: '#FDF2F2', color: '#800000', border: '#E8C5C5' },
  Available: { bg: '#EEF2FF', color: '#3730A3', border: '#C7D2FE' },

  // In-progress / Informational
  New: { bg: '#F3E8FF', color: '#6B21A8', border: '#DDD6FE' },
  Processing: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  'Out for Delivery': { bg: '#E0F2FE', color: '#075985', border: '#BAE6FD' },
  'On Delivery': { bg: '#E0F2FE', color: '#075985', border: '#BAE6FD' },
  'Pending Refund': { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  'Low Stock': { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },

  // Neutral / Inactive
  Inactive: { bg: '#F3F4F6', color: '#4B5563', border: '#D1D5DB' },
  Offline: { bg: '#F3F4F6', color: '#4B5563', border: '#D1D5DB' },
  Expired: { bg: '#F3F4F6', color: '#4B5563', border: '#D1D5DB' },
  Refunded: { bg: '#F3E8FF', color: '#6B21A8', border: '#DDD6FE' },

  // Critical / Failed / Cancelled
  Cancelled: { bg: '#FEE2E2', color: '#991B1B', border: '#FECACA' },
  Failed: { bg: '#FEE2E2', color: '#991B1B', border: '#FECACA' },
  'Out of Stock': { bg: '#FEE2E2', color: '#991B1B', border: '#FECACA' },

  // Stock Audit Operations (non-green)
  'Stock In': { bg: '#EEF2FF', color: '#3730A3', border: '#C7D2FE' },
  'Stock Out': { bg: '#FEE2E2', color: '#991B1B', border: '#FECACA' },
  'Adjust +': { bg: '#FDF2F2', color: '#800000', border: '#E8C5C5' },
  'Adjust -': { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
};
