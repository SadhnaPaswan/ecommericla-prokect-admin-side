import React, { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { encodeUpcABars, isValidUpcA } from '../../utils/upcA';

/**
 * Renders a GS1 UPC-A SVG barcode (12 digits: 1 + 5 + 5 + 1 layout
 * with extended start, center, and end guard bars).
 */
const UpcBarcode = ({
  value,
  compact = false,
  height = 48,
  showCaption = true,
  svgId,
}) => {
  const clean = String(value || '').replace(/\D/g, '');
  const valid = isValidUpcA(clean);
  const { code, totalModules, bars } = useMemo(() => encodeUpcABars(clean), [clean]);

  const quietZone = compact ? 7 : 10;
  const viewWidth = totalModules + quietZone * 2; // 115 or 109 modules
  const barHeight = compact ? 28 : height;
  const guardExtra = compact ? 4 : 7;
  const textY = barHeight + (compact ? 9 : 13);
  const svgHeight = showCaption ? barHeight + (compact ? 12 : 17) : barHeight + guardExtra;

  if (!clean || clean.length !== 12) {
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
          Enter 12-digit UPC-A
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
        py: compact ? 0.35 : 0.75,
        border: compact ? 'none' : '1px solid #EAEAEA',
        maxWidth: '100%',
      }}
    >
      <svg
        id={svgId}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${viewWidth} ${svgHeight}`}
        width={compact ? 132 : 230}
        height={compact ? 38 : Math.round(svgHeight * 1.4)}
        role="img"
        aria-label={`UPC-A barcode ${code}`}
        style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      >
        <rect x="0" y="0" width={viewWidth} height={svgHeight} fill="#FFFFFF" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={quietZone + bar.x}
            y={2}
            width={bar.width}
            height={bar.tall ? barHeight + guardExtra - 2 : barHeight - 2}
            fill="#111111"
          />
        ))}
        {showCaption && (
          <g
            fill="#111111"
            fontFamily="'Inter', 'Consolas', monospace"
            fontSize={compact ? 8.2 : 9.5}
            fontWeight="600"
          >
            {/* First digit outside left guard */}
            <text x={quietZone - 2.5} y={textY} textAnchor="end">
              {code[0]}
            </text>
            {/* Left 5 digits */}
            <text x={quietZone + 27.5} y={textY} textAnchor="middle" letterSpacing="1.1">
              {code.slice(1, 6)}
            </text>
            {/* Right 5 digits */}
            <text x={quietZone + 67.5} y={textY} textAnchor="middle" letterSpacing="1.1">
              {code.slice(6, 11)}
            </text>
            {/* 12th check digit outside right guard */}
            <text x={quietZone + totalModules + 2.5} y={textY} textAnchor="start">
              {code[11]}
            </text>
          </g>
        )}
      </svg>
      {!compact && !valid && (
        <Typography variant="caption" sx={{ color: '#B45309', fontSize: '0.7rem', mt: 0.25 }}>
          Invalid UPC-A check digit
        </Typography>
      )}
    </Box>
  );
};

export default UpcBarcode;
