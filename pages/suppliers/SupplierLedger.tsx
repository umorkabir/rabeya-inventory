import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

const SupplierLedger: React.FC = () => {
    const { suppliers, purchases, supplierPayments, purchaseReturns } = useContext(DataContext);
    const { settings } = useSettings();
    const [selectedSupplierId, setSelectedSupplierId] = useState<string>(suppliers[0]?.id || '');

    const ledgerData = useMemo(() => {
        if (!selectedSupplierId) return { transactions: [], finalBalance: 0 };
        
        const supplier = suppliers.find(s => s.id === selectedSupplierId);
        if (!supplier) return { transactions: [], finalBalance: 0 };

        let runningBalance = supplier.openingBalance;
        
        const transactions: any[] = [];

        // 1. Opening Balance
        if(supplier.openingBalance !== 0) {
            transactions.push({
                date: 'N/A',
                type: 'Opening Balance',
                details: 'Starting balance',
                debit: supplier.openingBalance > 0 ? supplier.openingBalance : 0,
                credit: supplier.openingBalance < 0 ? Math.abs(supplier.openingBalance) : 0,
                balance: runningBalance,
            });
        }
        
        // 2. Purchases
        const supplierPurchases = purchases
            .filter(p => p.supplierId === selectedSupplierId)
            .map(p => ({
                date: p.purchaseDate,
                type: 'Purchase',
                details: `Invoice: ${p.invoiceId}`,
                debit: p.totalCost,
                credit: p.paidAmount, // Credit the amount paid at time of purchase
            }));

        // 3. Payments
        const supplierSpecificPayments = supplierPayments
            .filter(p => p.supplierId === selectedSupplierId)
            .map(p => ({
                date: p.date,
                type: 'Payment',
                details: p.notes || `Payment via ${p.paymentMethod}`,
                debit: 0,
                credit: p.amount,
            }));

        // 4. Purchase Returns
        const supplierPurchaseReturns = purchaseReturns
            .filter(r => r.supplierId === selectedSupplierId)
            .map(r => ({
                date: r.date,
                type: 'Purchase Return',
                details: `Return for Invoice: ${r.originalPurchaseInvoiceId}`,
                debit: 0,
                credit: r.returnAmount,
            }));
            
        // Combine and sort all dated transactions
        const combined = [...supplierPurchases, ...supplierSpecificPayments, ...supplierPurchaseReturns]
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
        // Process transactions to calculate running balance
        const processedTransactions = combined.map(item => {
            runningBalance += (item.debit || 0) - (item.credit || 0);
            return {
                ...item,
                balance: runningBalance,
            };
        });
        
        // Prepend the initial opening balance transaction
        const finalTransactions = [...transactions, ...processedTransactions];

        return { transactions: finalTransactions, finalBalance: runningBalance };
    }, [selectedSupplierId, suppliers, purchases, supplierPayments, purchaseReturns]);

    const selectedSupplier = suppliers.find(s => s.id === selectedSupplierId);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Supplier Ledger</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    View all transactions (purchases, payments) for a single supplier.
                </p>
            </header>

            <Card className="p-0">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between p-4 border-b dark:border-slate-700">
                    <div className="w-full md:w-1/3">
                        <label htmlFor="supplierSelect" className="block text-sm font-medium">Select Supplier</label>
                        <select
                            id="supplierSelect"
                            value={selectedSupplierId}
                            onChange={e => setSelectedSupplierId(e.target.value)}
                            className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"
                        >
                            <option value="">-- Select a Supplier --</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.company})</option>)}
                        </select>
                    </div>
                     {selectedSupplier && (
                        <div className="mt-4 md:mt-0 text-right">
                            <p className="font-semibold text-lg text-slate-800 dark:text-slate-200">{selectedSupplier.company}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Current Due: <span className="font-bold text-danger-dark dark:text-danger-light">{formatCurrency(ledgerData.finalBalance, settings)}</span></p>
                        </div>
                     )}
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-slate-50 dark:bg-slate-700/50 dark:border-slate-700">
                            <tr>
                                <th className="p-4 font-semibold text-sm uppercase">Date</th>
                                <th className="p-4 font-semibold text-sm uppercase">Transaction Type</th>
                                <th className="p-4 font-semibold text-sm uppercase">Details</th>
                                <th className="p-4 font-semibold text-sm uppercase text-right">Debit (Purchase)</th>
                                <th className="p-4 font-semibold text-sm uppercase text-right">Credit (Payment/Return)</th>
                                <th className="p-4 font-semibold text-sm uppercase text-right">Balance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {ledgerData.transactions.map((t, index) => (
                                <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="p-4 text-sm">{t.date !== 'N/A' ? new Date(t.date).toLocaleDateString() : 'N/A'}</td>
                                    <td className="p-4 text-sm font-medium">{t.type}</td>
                                    <td className="p-4 text-sm">{t.details}</td>
                                    <td className="p-4 text-sm text-right font-mono text-slate-800 dark:text-slate-300">{t.debit > 0 ? formatCurrency(t.debit, settings) : '-'}</td>
                                    <td className="p-4 text-sm text-right font-mono text-success-dark dark:text-success-light">{t.credit > 0 ? formatCurrency(t.credit, settings) : '-'}</td>
                                    <td className="p-4 text-sm text-right font-bold text-slate-900 dark:text-slate-200">{formatCurrency(t.balance, settings)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {selectedSupplierId && ledgerData.transactions.length === 0 && <p className="text-center py-12 text-slate-500">No transactions found for this supplier.</p>}
                     {!selectedSupplierId && <p className="text-center py-12 text-slate-500">Please select a supplier to view their ledger.</p>}
                </div>
            </Card>
        </div>
    );
};

export default SupplierLedger;