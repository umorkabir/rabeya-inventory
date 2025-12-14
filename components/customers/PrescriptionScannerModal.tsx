import React, { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { useNotification } from '../../context/NotificationContext';

interface PrescriptionScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureSuccess: (base64Image: string) => void;
}

const PrescriptionScannerModal: React.FC<PrescriptionScannerModalProps> = ({ isOpen, onClose, onCaptureSuccess }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { addNotification } = useNotification();

  const startCamera = async () => {
    setError(null);
    setCapturedImage(null);
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
        await videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Failed to get camera stream:', err);
      let errText = 'Could not access the camera. Please ensure it is not in use by another application.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errText = 'Camera permission denied. Please allow camera access in your browser settings and try again.';
      }
      setError(errText);
      addNotification(errText, 'error');
    }
  };

  useEffect(() => {
    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    if (isOpen) {
      startCamera();
    }

    return () => stopCamera();
  }, [isOpen]);
  
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    setCapturedImage(canvas.toDataURL('image/jpeg', 0.9));
  };
  
  const handleConfirm = () => {
    if (capturedImage) {
      onCaptureSuccess(capturedImage);
      onClose();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in-up" aria-modal="true" role="dialog">
      <div className="absolute top-4 right-4 z-20">
        <button onClick={onClose} className="p-2 rounded-full bg-black/30 text-white hover:bg-black/50" aria-label="Close scanner">
          <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
        </button>
      </div>

      <div className="relative w-full max-w-3xl aspect-[4/3] rounded-xl overflow-hidden shadow-2xl bg-black">
        {error ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-800">
              <Icon className="w-12 h-12 text-red-400 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
              </Icon>
              <p className="text-red-300 font-semibold">{error}</p>
              <button onClick={startCamera} className="mt-4 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">Retry</button>
          </div>
        ) : capturedImage ? (
          <img src={capturedImage} alt="Prescription Preview" className="w-full h-full object-contain" />
        ) : (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 border-[20px] border-black/30 box-border rounded-xl pointer-events-none"></div>
          </>
        )}
      </div>
      
      {!error && <p className="mt-4 text-white font-medium">Position the prescription and capture.</p>}

      {!error && (
        <div className="mt-4 flex items-center gap-4">
          {capturedImage ? (
            <>
              <button onClick={handleRetake} className="flex items-center gap-2 bg-slate-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-slate-600 text-lg">
                <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.356 2.006 1.5 1.5 0 012.332-1.635 2.5 2.5 0 004.38-1.077l.08-.403.036-.184A.75.75 0 0113.5 10h3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-1.326a.75.75 0 01-.688-.75zM10 2.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM8.336 17.209a2.5 2.5 0 00-4.38 1.077l-.08.403-.036.184a.75.75 0 01-1.423-.464l.036-.184.08-.403a5.5 5.5 0 019.356-2.006 1.5 1.5 0 01-2.332 1.635zM10 17.5a.75.75 0 01-.75-.75v-3a.75.75 0 011.5 0v3a.75.75 0 01-.75.75zM2.5 10a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM16.5 10a.75.75 0 01.75-.75h.75a.75.75 0 010 1.5h-.75a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon>
                Retake
              </button>
              <button onClick={handleConfirm} className="flex items-center gap-2 bg-accent-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-accent-600 text-lg">
                <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" /></svg></Icon>
                Confirm
              </button>
            </>
          ) : (
            <button onClick={handleCapture} className="flex items-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary/90 text-lg">
              <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 8a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 018.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0016.07 6H17a2 2 0 012 2v7a2 2 0 01-2 2H3a2 2 0 01-2-2V8zm13.5 3a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" clipRule="evenodd" /></svg></Icon>
              Capture Image
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PrescriptionScannerModal;