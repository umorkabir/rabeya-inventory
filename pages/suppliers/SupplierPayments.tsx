import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

const SupplierPayments: React.FC = () => {
    const { suppliers, supplierPayments, addSupplierPayment } = useContext(DataContext);
    const { settings } = useSettings();
    const [supplierId, setSupplierId] = useState<string>(suppliers[0]?.id || '');
    const [amount, setAmount] = useState<number | ''>('');
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank'>('Bank');
    const [notes, setNotes] = useState('');
    const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!supplierId || !amount || amount <= 0) {
            alert('Please select a supplier and enter a valid payment amount.');
            return;
        }

        const supplier = suppliers.find(s => s.id === supplierId);
        if (!supplier) {
            alert('Selected supplier not found.');
            return;
        }

        addSupplierPayment({
            date: new Date().toISOString(),
            supplierId,
            supplierName: supplier.company,
            amount,
            paymentMethod,
            notes,
        });

        alert('Payment recorded successfully!');
        // Reset form
        setSupplierId(suppliers[0]?.id || '');
        setAmount('');
        setNotes('');
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Supplier Payments</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    Record payments made to suppliers.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <Card>
                        <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-slate-200">New Payment</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                             <div>
                                <label htmlFor="supplierId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Supplier</label>
                                <select id="supplierId" value={supplierId} onChange={e => setSupplierId(e.target.value)} className={inputStyles} required>
                                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.company})</option>)}
                                </select>
                            </div>
                             <div>
                                <label htmlFor="amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Amount</label>
                                <input type="number" id="amount" value={amount} onChange={e => setAmount(parseFloat(e.target.value) || '')} className={inputStyles} required/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Payment Method</label>
                                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as any)} className={inputStyles}>
                                    <option value="Bank">Bank</option>
                                    <option value="Cash">Cash</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notes</label>
                                <input type="text" id="notes" value={notes} onChange={e => setNotes(e.target.value)} className={inputStyles} placeholder="e.g. Payment for INV-123"/>
                            </div>
                            <button type="submit" className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                                Record Payment
                            </button>
                        </form>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card className="p-0">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-200">Payment History</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                                    <tr>
                                        <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300">Date</th>
                                        <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300">Supplier</th>
                                        <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300 text-right">Amount</th>
                                        <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300">Method</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {supplierPayments.map(p => (
                                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                            <td className="p-4 text-sm">{new Date(p.date).toLocaleDateString()}</td>
                                            <td className="p-4 text-sm font-medium">{p.supplierName}</td>
                                            <td className="p-4 text-sm text-right font-bold text-accent-600 dark:text-accent-400">{formatCurrency(p.amount, settings)}</td>
                                            <td className="p-4 text-sm">{p.paymentMethod}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default SupplierPayments;
