import React from 'react';
import { Chip } from '@mui/material';
import { STATUS_STYLES } from '../../utils/formatters';

const StatusChip = ({ status, size = 'small' }) => {
  const style = STATUS_STYLES[status] || {
    bg: '#F4F4F5',
    color: '#3F3F46',
    border: '#E4E4E7',
  };

  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.72rem' : '0.78rem',
        height: size === 'small' ? 23 : 26,
        borderRadius: '6px',
        '& .MuiChip-label': {
          px: 1,
        },
      }}
    />
  );
};

export default StatusChip;
