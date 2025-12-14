import React, { useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { Page } from '../../types';
import Receipt from '../../components/sales/Receipt';
import Icon from '../../components/Icon';
import { useHardware } from '../../context/HardwareContext';
import { generateEscPos } from '../../utils/escpos';
import { useNotification } from '../../context/NotificationContext';

interface PrintReceiptProps {
    setCurrentPage: (page: Page) => void;
}

const PrintReceipt: React.FC<PrintReceiptProps> = ({ setCurrentPage }) => {
    const { lastSale } = useContext(DataContext);
    const { settings } = useSettings();
    const { printerPort } = useHardware();
    const { addNotification } = useNotification();

    const handlePrint = async () => {
        if (!lastSale) return;

        if (printerPort) {
            try {
                const writer = printerPort.writable?.getWriter();
                if (writer) {
                    const escposData = generateEscPos(lastSale, settings);
                    await writer.write(escposData);
                    writer.releaseLock();
                    addNotification('Receipt sent to printer.', 'success');
                }
            } catch (error: any) {
                console.error("Failed to print via Web Serial:", error);
                addNotification(`Printer error: ${error.message}`, 'error');
            }
        } else {
            window.print();
        }
    };
    
    useEffect(() => {
        // Automatically trigger print on component mount if not using serial
        if (!printerPort) {
            // A short delay helps ensure content is rendered
            setTimeout(() => window.print(), 300);
        }
    }, [printerPort]);

    if (!lastSale) {
        return (
            <div className="text-center p-8">
                <p>No sale selected for printing.</p>
                <button onClick={() => setCurrentPage('sales_pos')} className="mt-4 text-primary hover:underline">Go to POS</button>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col items-center">
            <div className="w-full max-w-sm bg-white rounded-lg shadow-2xl p-4 no-print mb-8">
                 <h2 className="text-lg font-bold text-slate-800">Print Invoice</h2>
                 <p className="text-sm text-slate-600 mb-4">Invoice ready for printing.</p>
                 <div className="flex justify-between gap-2">
                    <button onClick={() => setCurrentPage('sales_pos')} className="w-full bg-slate-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-slate-700">
                        Back to POS
                    </button>
                     <button onClick={handlePrint} className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 flex items-center justify-center gap-2">
                        <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                        Print Again
                    </button>
                 </div>
            </div>

            <div id="receipt-to-print" className="print-area">
                <Receipt sale={lastSale} settings={settings} />
            </div>
        </div>
    );
};

export default PrintReceipt;