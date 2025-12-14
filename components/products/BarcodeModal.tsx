
import React from 'react';
import { ProductVariation } from '../../types';
import Icon from '../Icon';

interface BarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  variation: ProductVariation | null;
  productName: string;
}

const BarcodeModal: React.FC<BarcodeModalProps> = ({ isOpen, onClose, variation, productName }) => {
  if (!isOpen || !variation) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 print:hidden" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md m-4 transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Print Barcode</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
          </button>
        </div>
        
        <div id="barcode-to-print" className="text-center p-4 border rounded-lg dark:border-slate-600">
            <p className="font-semibold text-lg">{productName}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{variation.name}</p>
            {/* Placeholder for barcode component/image */}
            <svg id="barcode" className="mx-auto"></svg>
            <p className="font-mono tracking-widest mt-1">{variation.sku}</p>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button onClick={onClose} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200">
            Cancel
          </button>
          <button onClick={handlePrint} className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 flex items-center gap-2">
            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon> Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default BarcodeModal;