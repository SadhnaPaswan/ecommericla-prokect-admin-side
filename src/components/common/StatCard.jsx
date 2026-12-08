import React from 'react';
import { Card, CardContent, Box, Typography } from '@mui/material';

const StatCard = ({
  title,
  value,
  subtitle,
  trend,
  trendDirection = 'up',
  highlight = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  return (
    <Card
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="admin-card admin-card-hover"
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        borderColor: highlight ? '#D6B8BB' : '#EAEAEA',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Top accent bar moves smoothly without shifting card height */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          backgroundColor: '#800000',
          opacity: highlight ? 1 : 0,
          transform: highlight ? 'scaleX(1)' : 'scaleX(0.4)',
          transition: 'opacity 0.18s ease, transform 0.2s ease',
        }}
      />

      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
          <Typography
            variant="body2"
            sx={{
              color: '#6B6262',
              fontWeight: 500,
              fontSize: '0.81rem',
            }}
          >
            {title}
          </Typography>

          {trend && (
            <Typography
              variant="caption"
              className="tabular-nums"
              sx={{
                fontSize: '0.73rem',
                fontWeight: 600,
                color: trendDirection === 'up' ? '#3730A3' : '#991B1B',
              }}
            >
              {trend}
            </Typography>
          )}
        </Box>

        <Typography
          variant="h5"
          className="tabular-nums"
          sx={{
            fontWeight: 700,
            color: highlight ? '#5C001F' : '#252525',
            fontSize: { xs: '1.3rem', md: '1.45rem' },
            lineHeight: 1.2,
            transition: 'color 0.16s ease',
          }}
        >
          {value}
        </Typography>

        {subtitle && (
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mt: 0.65,
              color: '#7A7070',
              fontSize: '0.74rem',
            }}
          >
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
