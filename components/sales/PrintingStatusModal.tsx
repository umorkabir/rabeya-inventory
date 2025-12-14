import React, { useState, useEffect } from 'react';
import Icon from '../Icon';
import { useLocalization } from '../../context/LocalizationContext';

interface PrintingStatusModalProps {
  isOpen: boolean;
  onStartNewSale: () => void;
  onManualPrint: () => void;
}

const PrintingStatusModal: React.FC<PrintingStatusModalProps> = ({ isOpen, onStartNewSale, onManualPrint }) => {
  const [status, setStatus] = useState<'processing' | 'success'>('processing');
  const { t } = useLocalization();

  useEffect(() => {
    if (isOpen) {
      setStatus('processing');
      const timer = setTimeout(() => {
        setStatus('success');
      }, 500); // Short delay for user feedback

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-8 w-full max-w-sm m-4 text-center transform transition-all animate-fade-in-up">
        {status === 'processing' && (
          <>
            <div className="animate-spin text-primary dark:text-primary-light mx-auto mb-4">
                <Icon className="w-16 h-16"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg></Icon>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('finalizing_sale')}</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              {t('saving_transaction_details')}
            </p>
          </>
        )}
        {status === 'success' && (
            <>
                <div className="text-accent dark:text-accent-400 mx-auto mb-4">
                    <Icon className="w-16 h-16"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></Icon>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{t('sale_completed')}</h2>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    {t('what_next')}
                </p>
                 <div className="mt-8 space-y-3">
                    <button
                        onClick={onStartNewSale}
                        className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary/90 transition-opacity text-lg"
                    >
                        {t('start_new_sale')}
                    </button>
                    <button
                        onClick={onManualPrint}
                        className="w-full bg-slate-200 text-slate-800 font-bold py-2.5 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
                    >
                        Print Invoice
                    </button>
                </div>
            </>
        )}
      </div>
    </div>
  );
};

export default PrintingStatusModal;