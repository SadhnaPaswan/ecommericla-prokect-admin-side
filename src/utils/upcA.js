// GS1 UPC-A L-codes (left 6 digits) and R-codes (right 6 digits)
const L_CODES = [
  '0001101', // 0
  '0011001', // 1
  '0010011', // 2
  '0111101', // 3
  '0100011', // 4
  '0110001', // 5
  '0101111', // 6
  '0111011', // 7
  '0110111', // 8
  '0001011', // 9
];

const R_CODES = [
  '1110010', // 0
  '1100110', // 1
  '1101100', // 2
  '1000010', // 3
  '1011100', // 4
  '1001110', // 5
  '1010000', // 6
  '1000100', // 7
  '1001000', // 8
  '1110100', // 9
];

export const sanitizeUpcInput = (value = '') => String(value).replace(/\D/g, '').slice(0, 12);

export const calculateUpcACheckDigit = (elevenDigits) => {
  const clean = String(elevenDigits).replace(/\D/g, '');
  if (clean.length !== 11) return null;

  let oddSum = 0;
  let evenSum = 0;
  for (let i = 0; i < 11; i += 1) {
    const digit = Number(clean[i]);
    if (i % 2 === 0) oddSum += digit;
    else evenSum += digit;
  }

  const total = oddSum * 3 + evenSum;
  return (10 - (total % 10)) % 10;
};

export const isValidUpcA = (code) => {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length !== 12) return false;
  const expected = calculateUpcACheckDigit(clean.slice(0, 11));
  return Number(clean[11]) === expected;
};

export const generateUpcACode = (prefix = '890412') => {
  const cleanPrefix = String(prefix).replace(/\D/g, '').slice(0, 6).padEnd(6, '0');
  const randomFive = String(Math.floor(10000 + Math.random() * 90000));
  const base11 = `${cleanPrefix}${randomFive}`;
  const check = calculateUpcACheckDigit(base11);
  return `${base11}${check}`;
};

export const formatUpcADisplay = (code) => {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length !== 12) return code || '';
  return `${clean[0]} ${clean.slice(1, 6)} ${clean.slice(6, 11)} ${clean[11]}`;
};

/**
 * Encodes a 12-digit UPC-A code into an array of bar runs:
 * { x, width, tall } in module coordinates (total 95 modules).
 */
export const encodeUpcABars = (rawCode) => {
  const clean = String(rawCode || '').replace(/\D/g, '').padEnd(12, '0').slice(0, 12);
  const segments = [
    { bits: '101', tall: true }, // Start guard
    { bits: L_CODES[Number(clean[0])], tall: true }, // Number system digit (extended in UPC-A)
  ];

  for (let i = 1; i <= 5; i += 1) {
    segments.push({ bits: L_CODES[Number(clean[i])], tall: false });
  }

  segments.push({ bits: '01010', tall: true }); // Center guard

  for (let i = 6; i <= 10; i += 1) {
    segments.push({ bits: R_CODES[Number(clean[i])], tall: false });
  }

  segments.push({ bits: R_CODES[Number(clean[11])], tall: true }); // Check digit (extended in UPC-A)
  segments.push({ bits: '101', tall: true }); // End guard

  const bars = [];
  let cursor = 0;

  segments.forEach((seg) => {
    for (let i = 0; i < seg.bits.length; i += 1) {
      if (seg.bits[i] === '1') {
        const prev = bars[bars.length - 1];
        if (prev && prev.tall === seg.tall && prev.x + prev.width === cursor) {
          prev.width += 1;
        } else {
          bars.push({ x: cursor, width: 1, tall: seg.tall });
        }
      }
      cursor += 1;
    }
  });

  return {
    code: clean,
    totalModules: cursor, // 95
    bars,
  };
};
