import React, { useState } from 'react';
import { Box } from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

/**
 * Renders a product, category, or banner thumbnail without leaking duplicate alt text
 * or placeholder initials if a remote image is unavailable.
 */
const GroceryImage = ({
  src,
  alt = '',
  width = 44,
  height = 44,
  borderRadius = '8px',
  sx = {},
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <Box
        aria-hidden="true"
        className={className}
        sx={{
          width,
          height,
          borderRadius,
          backgroundColor: '#F6F3F3',
          border: '1px solid #EAEAEA',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#A59899',
          flexShrink: 0,
          overflow: 'hidden',
          ...sx,
        }}
      >
        <Inventory2OutlinedIcon sx={{ fontSize: Number(width) >= 100 ? 28 : 18 }} />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt=""
      title={alt}
      aria-hidden="true"
      className={className}
      onError={() => setFailedSrc(src)}
      sx={{
        width,
        height,
        borderRadius,
        objectFit: 'cover',
        border: '1px solid #EAEAEA',
        backgroundColor: '#FAF8F8',
        flexShrink: 0,
        display: 'block',
        ...sx,
      }}
    />
  );
};

export default GroceryImage;
