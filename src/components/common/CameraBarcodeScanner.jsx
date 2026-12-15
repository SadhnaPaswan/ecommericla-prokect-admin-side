import React, { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Box, Typography, Alert, CircularProgress } from '@mui/material';

/**
 * Live webcam / mobile camera barcode scanner using html5-qrcode.
 * Supports Code 128, UPC-A, EAN-13, and QR codes with cooldown protection.
 */
const CameraBarcodeScanner = ({ active, onScan }) => {
  const rawId = useId();
  const containerId = `camera-scanner-${rawId.replace(/:/g, '')}`;
  const scannerRef = useRef(null);
  const onScanRef = useRef(onScan);
  const lastDecodedRef = useRef({ value: '', time: 0 });
  const [status, setStatus] = useState('starting');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!active) return undefined;

    let cancelled = false;
    const html5QrCode = new Html5Qrcode(containerId, {
      formatsToSupport: [
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.QR_CODE,
      ],
      verbose: false,
    });
    scannerRef.current = html5QrCode;

    const startCamera = async () => {
      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 240, height: 110 },
          },
          (decodedText) => {
            const now = Date.now();
            const clean = String(decodedText || '').trim();
            if (!clean) return;
            // 1.2s cooldown prevents duplicate scans on the same frame burst
            if (
              lastDecodedRef.current.value === clean &&
              now - lastDecodedRef.current.time < 1200
            ) {
              return;
            }
            lastDecodedRef.current = { value: clean, time: now };
            onScanRef.current?.(clean);
          },
          () => {
            // Ignore per-frame decode misses
          }
        );

        if (!cancelled) {
          setStatus('running');
          setErrorMsg('');
        }
      } catch (err) {
        if (!cancelled) {
          setStatus('error');
          const msg =
            err?.message?.includes('NotAllowedError') || String(err).includes('Permission')
              ? 'Camera permission denied. Allow camera access or switch to USB / Manual Scan.'
              : 'No active camera detected on this device. Use USB / Manual Scan or Quick Test Barcodes below.';
          setErrorMsg(msg);
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      const instance = scannerRef.current;
      scannerRef.current = null;
      if (instance) {
        try {
          if (instance.isScanning) {
            instance
              .stop()
              .then(() => instance.clear())
              .catch(() => {});
          } else {
            instance.clear();
          }
        } catch {
          // Ignore cleanup errors on unmount
        }
      }
    };
  }, [active, containerId]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          minHeight: 210,
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid #EAEAEA',
          backgroundColor: '#181415',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box id={containerId} sx={{ width: '100%' }} />

        {status === 'starting' && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              color: '#FFFFFF',
              bgcolor: 'rgba(24, 20, 21, 0.85)',
            }}
          >
            <CircularProgress size={26} sx={{ color: '#FFFFFF' }} />
            <Typography variant="caption">Starting camera scanner...</Typography>
          </Box>
        )}
      </Box>

      {status === 'error' && (
        <Alert severity="warning" sx={{ borderRadius: '8px', fontSize: '0.8rem' }}>
          {errorMsg}
        </Alert>
      )}
    </Box>
  );
};

export default CameraBarcodeScanner;
