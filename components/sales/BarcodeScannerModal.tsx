import React, { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { useNotification } from '../../context/NotificationContext';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (barcode: string) => void;
}

const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, onClose, onScanSuccess }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { addNotification } = useNotification();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Preload beep sound
  useEffect(() => {
    audioRef.current = new Audio('data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + Array(1e3).join('1212110'));
  }, []);
  
  const startScan = async () => {
    setError(null);
    // @ts-ignore
    if (!('BarcodeDetector' in window)) {
      const errText = 'Barcode Detector API is not supported in this browser.';
      setError(errText);
      addNotification('Barcode scanning not supported on this device.', 'error');
      return () => {}; // Return empty cleanup function
    }
    
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
        await videoRef.current.play();
      }

      // @ts-ignore
      const barcodeDetector = new window.BarcodeDetector({
        formats: ['ean_13', 'code_128', 'qr_code', 'upc_a', 'upc_e'],
      });

      let animationFrameId: number;
      const detectBarcode = async () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          try {
            const barcodes = await barcodeDetector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              audioRef.current?.play();
              onScanSuccess(barcodes[0].rawValue);
              // Stop scanning is handled in the cleanup
            }
          } catch (err) {
            console.error('Barcode detection failed:', err);
          }
        }
        if (streamRef.current?.active) {
          animationFrameId = requestAnimationFrame(detectBarcode);
        }
      };

      detectBarcode();
      
      return () => {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
      };

    } catch (err: any) {
      console.error('Failed to get camera stream:', err);
      let errText = 'Could not access the camera. Please ensure it is not in use by another application.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errText = 'Camera permission denied. Please allow camera access in your browser settings and try again.';
      }
      setError(errText);
      addNotification(errText, 'error');
    }
    return () => {};
  };

  useEffect(() => {
    let cleanupDetection: (() => void) | undefined;
  
    const stopScan = () => {
      cleanupDetection?.();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  
    if (isOpen) {
      startScan().then(cleanup => {
        if (cleanup) {
          cleanupDetection = cleanup;
        }
      });
    }
  
    return () => {
      stopScan();
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in-up" aria-modal="true" role="dialog">
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-black/30 text-white hover:bg-black/50 transition-colors"
          aria-label="Close scanner"
        >
          <Icon className="w-6 h-6">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Icon>
        </button>
      </div>

      <div className="relative w-full max-w-lg h-64 rounded-xl overflow-hidden shadow-2xl bg-black">
        {error ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-800">
              <Icon className="w-12 h-12 text-red-400 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
              </Icon>
              <p className="text-red-300 font-semibold">{error}</p>
              <button onClick={startScan} className="mt-4 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">Retry</button>
          </div>
        ) : (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4/5 h-2/5 border-4 border-white/50 rounded-lg shadow-lg relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-full h-0.5 bg-danger-500 animate-scan-line shadow-[0_0_10px_theme(colors.danger.500)]"></div>
                </div>
            </div>
          </>
        )}
      </div>
      
      {!error && <p className="mt-4 text-white font-medium">Position the barcode inside the frame</p>}
    </div>
  );
};

export default BarcodeScannerModal;