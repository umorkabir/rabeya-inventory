import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const TaxReport: React.FC = () => {
    const { sales, stores } = useContext(DataContext);
    const { settings } = useSettings();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });

    const taxData = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);
        
        const relevantSales = sales.filter(s => {
            const d = new Date(s.date); return d >= fromDate && d <= toDate && s.taxAmount > 0;
        });

        const summary = relevantSales.reduce((acc, s) => {
            acc.totalAmount += s.amount;
            const taxableAmount = s.subtotal - (s.discountAmount || 0);
            acc.totalTaxableAmount += taxableAmount;
            acc.totalTax += s.taxAmount;
            return acc;
        }, { totalAmount: 0, totalTaxableAmount: 0, totalTax: 0 });
        
        return { sales: relevantSales, summary };
    }, [dateRange, sales]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Tax Report</h1>
                    <p className="mt-1 text-slate-600">Summarize tax collected from sales.</p>
                </div>
                 <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>
             <Card className="card-print-styles">
                <div className="flex gap-4 mb-4 pb-4 border-b dark:border-slate-700 no-print">
                    <div><label className="text-sm">From</label><input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/></div>
                    <div><label className="text-sm">To</label><input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/></div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card><p className="text-sm text-slate-500">Total Sales Amount</p><p className="text-2xl font-bold">{formatCurrency(taxData.summary.totalAmount, settings)}</p></Card>
                    <Card><p className="text-sm text-slate-500">Total Taxable Amount</p><p className="text-2xl font-bold">{formatCurrency(taxData.summary.totalTaxableAmount, settings)}</p></Card>
                    <Card><p className="text-sm text-slate-500">Total Tax Collected</p><p className="text-2xl font-bold text-green-600">{formatCurrency(taxData.summary.totalTax, settings)}</p></Card>
                </div>
                <div className="overflow-x-auto print:overflow-visible"><table className="w-full text-left text-sm">
                    <thead><tr className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                        <th className="p-3 font-semibold uppercase text-slate-500">Date</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Invoice #</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Customer</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Store</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Amount</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Taxable Amount</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Tax Amount</th></tr></thead>
                    <tbody>{taxData.sales.map(s => <tr key={s.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                        <td className="p-3">{new Date(s.date).toLocaleDateString()}</td>
                        <td className="p-3 font-mono">{s.invoiceId}</td>
                        <td className="p-3">{s.customerName}</td>
                        <td className="p-3">{stores.find(store => store.id === s.storeId)?.name || 'N/A'}</td>
                        <td className="p-3 text-right">{formatCurrency(s.amount, settings)}</td>
                        <td className="p-3 text-right">{formatCurrency(s.subtotal - (s.discountAmount || 0), settings)}</td>
                        <td className="p-3 text-right font-medium">{formatCurrency(s.taxAmount, settings)}</td>
                    </tr>)}</tbody>
                </table></div>
            </Card>
        </div>
    );
};

export default TaxReport;