// Code 128 (Code Set B) helpers + format validation

export const sanitizeCode128Input = (value = '') => {
  // Printable ASCII (32..126), trimmed leading spaces, max 32 chars
  return String(value)
    .replace(/[^\x20-\x7E]/g, '')
    .slice(0, 32);
};

export const isValidCode128 = (code) => {
  const clean = String(code || '').trim();
  if (clean.length < 3 || clean.length > 32) return false;
  return /^[\x20-\x7E]+$/.test(clean);
};

export const generateCode128Value = (sku = '') => {
  const cleanSku = String(sku || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  if (cleanSku) {
    return `${cleanSku}-${suffix}`;
  }
  return `BLK-${suffix}-${String(Math.floor(100 + Math.random() * 900))}`;
};
