import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Box, Typography } from '@mui/material';
import { isValidCode128 } from '../../utils/barcode';

/**
 * Renders a standard ISO/IEC 15417 Code 128 SVG barcode using JsBarcode.
 */
const Code128Barcode = ({
  value,
  compact = false,
  height = 46,
  showCaption = true,
  svgId,
}) => {
  const svgRef = useRef(null);
  const clean = String(value || '').trim();
  const valid = isValidCode128(clean);

  useEffect(() => {
    if (!valid || !svgRef.current) return;
    try {
      JsBarcode(svgRef.current, clean, {
        format: 'CODE128',
        width: compact ? 1.15 : 1.75,
        height: compact ? 26 : height,
        displayValue: showCaption,
        fontSize: compact ? 10 : 12.5,
        font: "'Inter', 'Consolas', monospace",
        fontOptions: '600',
        textMargin: compact ? 2 : 4,
        margin: compact ? 3 : 6,
        background: '#FFFFFF',
        lineColor: '#111111',
      });
    } catch {
      // Fallback handled cleanly when invalid characters are entered
    }
  }, [clean, valid, compact, height, showCaption]);

  if (!valid) {
    return (
      <Box
        sx={{
          px: 1.25,
          py: 0.75,
          borderRadius: '6px',
          bgcolor: '#FAF7F7',
          border: '1px dashed #D8C7C9',
          display: 'inline-block',
        }}
      >
        <Typography variant="caption" sx={{ color: '#7A7070', fontWeight: 600 }}>
          Enter Code 128 (3+ chars)
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: compact ? '4px' : '8px',
        px: compact ? 0.5 : 1.25,
        py: compact ? 0.25 : 0.6,
        border: compact ? 'none' : '1px solid #EAEAEA',
        maxWidth: '100%',
        overflow: 'hidden',
      }}
    >
      <svg
        ref={svgRef}
        id={svgId}
        role="img"
        aria-label={`Code 128 barcode ${clean}`}
        style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      />
    </Box>
  );
};

export default Code128Barcode;
