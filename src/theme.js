import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#800000',
      dark: '#5C001F',
      light: '#A33333',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#5C001F',
      dark: '#3D0014',
      light: '#8A2B48',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F8F6F6',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#252525',
      secondary: '#6B6262',
    },
    divider: '#EAEAEA',
    success: {
      main: '#1D4ED8',
      light: '#EFF6FF',
      dark: '#1E3A8A',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#B45309',
      light: '#FFFBEB',
      dark: '#78350F',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#B91C1C',
      light: '#FEF2F2',
      dark: '#7F1D1D',
      contrastText: '#FFFFFF',
    },
    info: {
      main: '#0369A1',
      light: '#F0F9FF',
      dark: '#0C4A6E',
      contrastText: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h4: {
      fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#252525',
    },
    h5: {
      fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: '#252525',
    },
    h6: {
      fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: '#252525',
    },
    subtitle1: {
      fontWeight: 600,
    },
    subtitle2: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '-0.005em',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F8F6F6',
          color: '#252525',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          border: '1px solid #EAEAEA',
          boxShadow: '0 1px 2px rgba(16, 24, 40, 0.04)',
          backgroundImage: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingInline: 14,
          paddingBlock: 7,
          fontSize: '0.84rem',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          backgroundColor: '#800000',
          '&:hover': {
            backgroundColor: '#5C001F',
          },
        },
        outlinedPrimary: {
          borderColor: '#D6B8BB',
          color: '#800000',
          backgroundColor: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#FDF2F2',
            borderColor: '#800000',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#FFFFFF',
          fontSize: '0.875rem',
          '& fieldset': {
            borderColor: '#E2DCDC',
          },
          '&:hover fieldset': {
            borderColor: '#C5B8B9',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 6,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: '1px solid #EAEAEA',
          boxShadow: '0 18px 40px rgba(24, 16, 18, 0.14)',
          margin: '16px',
          width: 'calc(100% - 32px)',
          maxHeight: 'calc(100% - 32px)',
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        toolbar: {
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          rowGap: 6,
          paddingInline: 12,
          '@media (max-width: 600px)': {
            justifyContent: 'center',
            paddingInline: 8,
            paddingBlock: 8,
          },
        },
        spacer: {
          '@media (max-width: 600px)': {
            display: 'none',
          },
        },
      },
    },
    MuiDataGrid: {
      defaultProps: {
        slotProps: {
          basePagination: {
            showFirstButton: true,
            showLastButton: true,
          },
        },
      },
      styleOverrides: {
        root: {
          border: '1px solid #EAEAEA',
          borderRadius: 8,
          backgroundColor: '#FFFFFF',
          fontSize: '0.84rem',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#FAF8F8',
            borderBottom: '1px solid #EAEAEA',
            color: '#5C5454',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 600,
            fontSize: '0.73rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          },
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #F3F0F0',
            display: 'flex',
            alignItems: 'center',
            lineHeight: '1.35 !important',
            fontVariantNumeric: 'tabular-nums',
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: '#FCF9F9',
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid #EAEAEA',
            minHeight: 52,
            backgroundColor: '#FFFFFF',
          },
          '& .MuiTablePagination-actions .MuiIconButton-root': {
            borderRadius: 6,
            marginLeft: 2,
            color: '#5C001F',
            '&:hover': {
              backgroundColor: '#FDF2F2',
            },
            '&.Mui-disabled': {
              color: '#C7BCBE',
            },
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.85rem',
          minHeight: 42,
        },
      },
    },
  },
});

export default theme;
