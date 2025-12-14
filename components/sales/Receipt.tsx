import React from 'react';
import { Sale, Settings } from '../../types';
import { formatCurrency } from '../../utils/formatting';

interface ReceiptProps {
  sale: Sale;
  settings: Settings;
}

const Receipt: React.FC<ReceiptProps> = ({ sale, settings }) => {
    const paperWidth = settings.paperWidth || 80;
    const fontSize = settings.fontSize || 14;
    const pointsEarned = Math.floor(sale.amount * settings.loyaltyPointsPerDollar);

    return (
        <div 
            className="bg-white text-black p-2 receipt-font" 
            style={{ width: `${paperWidth}mm`, fontSize: `${fontSize}px`, fontFamily: settings.fontFamily }}
        >
            <div className="text-center">
                {settings.showLogo && settings.logoUrl && <img src={settings.logoUrl} alt="Logo" className="mx-auto h-12 my-2" />}
                {settings.pharmacyName && <h1 className="text-lg font-bold">{settings.pharmacyName}</h1>}
                {settings.showAddress && <p className="text-xs">{settings.address}</p>}
                {settings.showPhoneEmail && <p className="text-xs">{settings.phone} {settings.email && `• ${settings.email}`}</p>}
                {settings.receiptHeader && <h2 className="text-sm font-bold my-2">{settings.receiptHeader}</h2>}
            </div>

            <div className="text-xs my-2 border-t border-b border-dashed border-black py-1">
                {settings.showInvoiceId && <p>Invoice: {sale.invoiceId}</p>}
                {settings.showDateTime && <p>Date: {new Date(sale.date).toLocaleString()}</p>}
                {settings.showCustomerName && <p>Customer: {sale.customerName}</p>}
                {settings.showSoldBy && <p>Sold By: {sale.soldBy}</p>}
            </div>

            <table className="w-full text-xs">
                <thead>
                    <tr className="border-b border-dashed border-black">
                        <th className="text-left">Item</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {sale.products.map(item => (
                        <tr key={item.variationId}>
                            <td className="py-1">{item.medicineName} ({item.variationName})</td>
                            <td className="text-center py-1">{item.quantity}</td>
                            <td className="text-right py-1">{formatCurrency(item.unitPrice, settings)}</td>
                            <td className="text-right py-1">{formatCurrency(item.unitPrice * item.quantity, settings)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            <div className="text-xs my-2 border-t border-dashed border-black pt-1 text-right">
                <p>Subtotal: {formatCurrency(sale.subtotal, settings)}</p>
                {settings.showDiscountDetails && sale.discountAmount && sale.discountAmount > 0 && <p>Discount: -{formatCurrency(sale.discountAmount, settings)}</p>}
                {sale.redeemedAmount && sale.redeemedAmount > 0 && <p>Loyalty Points Redeemed: -{formatCurrency(sale.redeemedAmount, settings)}</p>}
                {settings.showTaxOnReceipt && sale.taxAmount > 0 && <p>Tax: {formatCurrency(sale.taxAmount, settings)}</p>}
                <p className="font-bold text-sm">Total: {formatCurrency(sale.amount, settings)}</p>
            </div>
            
            {settings.showPaymentMethod && (
                 <div className="text-xs my-2 border-t border-dashed border-black pt-1 text-right">
                    <p>{sale.paymentMethod} Paid: {formatCurrency(sale.totalPaid, settings)}</p>
                    {sale.totalPaid > sale.amount && <p>Change: {formatCurrency(sale.totalPaid - sale.amount, settings)}</p>}
                 </div>
            )}
            
            {settings.loyaltyEnabled && (
                <div className="text-xs my-2 border-t border-dashed border-black pt-1">
                    <p>Points Earned on this sale: {pointsEarned}</p>
                </div>
            )}

            <div className="text-center text-xs mt-2">
                {settings.receiptFooter && <p>{settings.receiptFooter}</p>}
            </div>
        </div>
    );
};

export default Receipt;