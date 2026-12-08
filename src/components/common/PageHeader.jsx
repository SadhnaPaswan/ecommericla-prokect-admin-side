import React from 'react';
import { Box, Typography, Breadcrumbs, Link as MuiLink } from '@mui/material';
import { Link } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const PageHeader = ({ title, subtitle, breadcrumbs = [], action = null }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', sm: 'flex-end' },
        gap: 1.5,
        mb: 2.5,
      }}
    >
      <Box>
        {breadcrumbs.length > 0 && (
          <Breadcrumbs
            separator={<NavigateNextIcon sx={{ fontSize: 15, color: '#9CA3AF' }} />}
            sx={{ mb: 0.4 }}
          >
            <MuiLink
              component={Link}
              to="/"
              underline="hover"
              sx={{ color: '#6B6262', fontSize: '0.76rem', fontWeight: 500 }}
            >
              Overview
            </MuiLink>
            {breadcrumbs.map((crumb, idx) =>
              crumb.to ? (
                <MuiLink
                  key={idx}
                  component={Link}
                  to={crumb.to}
                  underline="hover"
                  sx={{ color: '#6B6262', fontSize: '0.76rem', fontWeight: 500 }}
                >
                  {crumb.label}
                </MuiLink>
              ) : (
                <Typography
                  key={idx}
                  sx={{ color: '#800000', fontSize: '0.76rem', fontWeight: 600 }}
                >
                  {crumb.label}
                </Typography>
              )
            )}
          </Breadcrumbs>
        )}
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, color: '#252525', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: '#6B6262', mt: 0.25, fontSize: '0.84rem' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{action}</Box>}
    </Box>
  );
};

export default PageHeader;
