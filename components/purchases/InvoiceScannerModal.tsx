import React, { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { useNotification } from '../../context/NotificationContext';
import { GoogleGenAI } from '@google/genai';

interface InvoiceScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (items: any[]) => void;
}

const InvoiceScannerModal: React.FC<InvoiceScannerModalProps> = ({ isOpen, onClose, onScanSuccess }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addNotification } = useNotification();

  const startCamera = async () => {
    setError(null);
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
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

  const handleCapture = async () => {
      if (!videoRef.current || !canvasRef.current) return;
      setIsLoading(true);

      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      
      const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const imagePart = { inlineData: { mimeType: 'image/jpeg', data: base64Image } };
        
        const systemInstruction = `You are an OCR assistant for a pharmacy. Extract the line items from this invoice. For each item, provide the product name, quantity, unit price, and total price. Provide the output ONLY as a valid JSON array of objects with keys: "productName", "quantity", "unitPrice", "totalPrice". If you cannot determine a value, use null.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image', // Using a model that supports images
            contents: { parts: [imagePart, { text: 'Extract line items from this invoice.' }] },
            config: {
                systemInstruction,
                responseMimeType: 'application/json'
            }
        });
        
        const parsedItems = JSON.parse(response.text);
        onScanSuccess(parsedItems);
        onClose();

      } catch (err) {
        console.error("AI Invoice Scan Error:", err);
        addNotification("Failed to parse invoice. Please try again with a clearer image.", 'error');
      } finally {
        setIsLoading(false);
      }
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
        {isLoading ? (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10">
                <svg className="animate-spin h-12 w-12 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <p className="mt-4 text-white font-medium">Analyzing invoice with AI...</p>
            </div>
        ) : error ? (
           <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-800">
              <Icon className="w-12 h-12 text-red-400 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
              </Icon>
              <p className="text-red-300 font-semibold">{error}</p>
              <button onClick={startCamera} className="mt-4 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">Retry</button>
          </div>
        ) : (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 border-[20px] border-black/30 box-border rounded-xl"></div>
          </>
        )}
      </div>
      
      {!error && (
        <>
            <p className="mt-4 text-white font-medium">Ensure the invoice is clear and well-lit.</p>
            <button onClick={handleCapture} disabled={isLoading} className="mt-4 flex items-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary/90 disabled:bg-slate-500 text-lg">
                <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 8a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 018.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0016.07 6H17a2 2 0 012 2v7a2 2 0 01-2 2H3a2 2 0 01-2-2V8zm13.5 3a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" clipRule="evenodd" /></svg></Icon>
                Capture Invoice
            </button>
        </>
      )}
    </div>
  );
};

export default InvoiceScannerModal;