import React, { useRef, useState } from 'react';
import { Box, Typography, TextField, Chip, Button } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import GroceryImage from './GroceryImage';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const ImageDropzone = ({
  value,
  onChange,
  label = 'Image URL',
  previewAlt = 'Preview',
  presets = [],
  aspectHeight = 68,
  aspectWidth = 68,
  fullWidthPreview = false,
}) => {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState('');
  const [fileName, setFileName] = useState('');

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFileError('Only image files (PNG, JPG, WebP, SVG) are supported.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('Image size must be under 2 MB.');
      return;
    }

    setFileError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const isDataUrl = typeof value === 'string' && value.startsWith('data:image/');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      {/* Drag and Drop Area */}
      <Box
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        sx={{
          border: isDragging ? '1.5px dashed #800000' : '1.5px dashed #D6C5C7',
          borderRadius: '10px',
          backgroundColor: isDragging ? '#FDF2F2' : '#FAF8F8',
          p: 1.5,
          display: 'flex',
          flexDirection: { xs: 'column', sm: fullWidthPreview ? 'column' : 'row' },
          alignItems: 'center',
          gap: 1.75,
          cursor: 'pointer',
          transition: 'border-color 0.16s ease, background-color 0.16s ease',
          '&:hover': {
            borderColor: '#800000',
            backgroundColor: '#FDF7F7',
          },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            processFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <GroceryImage
          src={value}
          alt={previewAlt}
          width={fullWidthPreview ? '100%' : aspectWidth}
          height={fullWidthPreview ? 135 : aspectHeight}
          borderRadius="8px"
        />

        <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: fullWidthPreview ? 'center' : 'left' } }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              color: '#800000',
              fontWeight: 600,
              fontSize: '0.84rem',
            }}
          >
            <CloudUploadOutlinedIcon sx={{ fontSize: 19 }} />
            <span>
              {isDragging ? 'Drop image here' : 'Drag & drop image here, or click to browse'}
            </span>
          </Box>
          <Typography variant="caption" sx={{ display: 'block', color: '#6B6262', mt: 0.25 }}>
            {fileName && isDataUrl
              ? `Uploaded: ${fileName}`
              : 'Supports PNG, JPG, WebP up to 2 MB'}
          </Typography>
        </Box>

        {value && (
          <Button
            size="small"
            color="inherit"
            onClick={(e) => {
              e.stopPropagation();
              setFileName('');
              setFileError('');
              onChange('');
            }}
            startIcon={<DeleteOutlineRoundedIcon fontSize="small" />}
            sx={{ color: '#6B6262', fontSize: '0.75rem', flexShrink: 0 }}
          >
            Clear
          </Button>
        )}
      </Box>

      {fileError && (
        <Typography variant="caption" sx={{ color: '#B91C1C', fontWeight: 600 }}>
          {fileError}
        </Typography>
      )}

      {/* Optional Direct URL Input */}
      <TextField
        fullWidth
        size="small"
        label={label}
        placeholder="Or paste an image URL..."
        value={isDataUrl ? '' : value}
        onChange={(e) => {
          setFileName('');
          setFileError('');
          onChange(e.target.value);
        }}
      />

      {presets.length > 0 && (
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          {presets.map((preset) => (
            <Chip
              key={preset.label}
              label={preset.label}
              size="small"
              clickable
              onClick={() => {
                setFileName('');
                setFileError('');
                onChange(preset.url);
              }}
              sx={{
                fontSize: '0.72rem',
                bgcolor: value === preset.url ? '#800000' : '#FAF7F7',
                color: value === preset.url ? '#FFFFFF' : '#5C001F',
                fontWeight: 600,
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ImageDropzone;
