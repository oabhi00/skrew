import React, { useEffect, useRef } from "react";
import { BrowserMultiFormatReader, BarcodeFormat } from '@zxing/browser';

function getRandomId() {
  return "barcode-video-" + Math.random().toString(36).slice(2, 10);
}

export default function BarcodeScanner({
  onScan,
  onError,
  className = "",
  style = {},
}) {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const idRef = useRef(getRandomId());
  const unmountedRef = useRef(false);

  useEffect(() => {
    if (!videoRef.current) return;
    let isMounted = true;

    const startScanning = async () => {
      try {
        const reader = new BrowserMultiFormatReader();
        readerRef.current = reader;

        // Configure formats to scan for barcodes (not QR codes)
        reader.setFormats([
          BarcodeFormat.CODE_128,
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.CODE_39,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
        ]);

        // Start video stream
        const constraints = { facingMode: "environment" };
        await reader.decodeFromConstraints(
          { video: constraints },
          videoRef.current,
          (result, error) => {
            if (unmountedRef.current) return;
            if (result && isMounted && onScan) {
              onScan(result.getText());
            }
            if (error && isMounted && onError && !String(error).toLowerCase().includes("permission")) {
              onError(error);
            }
          }
        );
      } catch (err) {
        if (isMounted && onError) onError(err);
      }
    };

    startScanning();

    return () => {
      isMounted = false;
      unmountedRef.current = true;
      if (readerRef.current) {
        readerRef.current.reset();
      }
    };
  }, [onScan, onError]);

  return (
    <div
      ref={videoRef}
      id={idRef.current}
      className={className}
      style={{
        width: 280,
        height: 280,
        ...style,
        background: "#000",
        borderRadius: 12,
        overflow: "hidden",
      }}
    />
  );
}
