import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`p-4 border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const PurchaseReport: React.FC = () => {
    const { purchases, suppliers, stores } = useContext(DataContext);
    const { settings } = useSettings();
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });
    const [supplierId, setSupplierId] = useState('');

    const filteredPurchases = useMemo(() => {
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to);
        toDate.setHours(23, 59, 59, 999);

        return purchases.filter(p => {
            const purchaseDate = new Date(p.purchaseDate);
            const supplierMatch = !supplierId || p.supplierId === supplierId;
            return purchaseDate >= fromDate && purchaseDate <= toDate && supplierMatch;
        }).sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
    }, [purchases, dateRange, supplierId]);
    
    const summary = useMemo(() => {
        return filteredPurchases.reduce((acc, p) => {
            acc.totalAmount += p.totalCost;
            acc.totalPaid += p.paidAmount;
            return acc;
        }, { count: filteredPurchases.length, totalAmount: 0, totalPaid: 0 });
    }, [filteredPurchases]);
    
    const totalDue = summary.totalAmount - summary.totalPaid;

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Purchase Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Analyze your purchase history and costs.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="Total Purchases" value={summary.count} color="border-primary" />
                <KpiCard title="Total Amount" value={formatCurrency(summary.totalAmount, settings)} color="border-success" />
                <KpiCard title="Total Paid" value={formatCurrency(summary.totalPaid, settings)} color="border-primary-400" />
                <KpiCard title="Total Due" value={formatCurrency(totalDue, settings)} color="border-danger" />
            </div>

            <Card className="p-0 card-print-styles">
                <div className="p-4 no-print">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b dark:border-slate-700">
                        <div>
                            <label className="text-sm font-medium">From Date</label>
                            <input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/>
                        </div>
                         <div>
                            <label className="text-sm font-medium">To Date</label>
                            <input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/>
                        </div>
                         <div>
                            <label className="text-sm font-medium">Supplier</label>
                            <select value={supplierId} onChange={e => setSupplierId(e.target.value)} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All Suppliers</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.company}</option>)}</select>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                         <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Date</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Invoice #</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Supplier</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Store</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Items</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Cost</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Shipping</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Paid</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Due</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Payment Status</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Order Status</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPurchases.map(p => {
                                const due = p.totalCost - p.paidAmount;
                                return (
                                <tr key={p.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-3">{new Date(p.purchaseDate).toLocaleDateString()}</td>
                                    <td className="p-3 font-mono">{p.invoiceId}</td>
                                    <td className="p-3">{p.supplierName}</td>
                                    <td className="p-3">{stores.find(s=>s.id === p.storeId)?.name}</td>
                                    <td className="p-3 text-center">{p.products.length}</td>
                                    <td className="p-3 text-right font-medium">{formatCurrency(p.totalCost, settings)}</td>
                                    <td className="p-3 text-right">{formatCurrency(p.shippingCost || 0, settings)}</td>
                                    <td className="p-3 text-right text-green-600">{formatCurrency(p.paidAmount, settings)}</td>
                                    <td className={`p-3 text-right font-bold ${due > 0 ? 'text-danger-dark dark:text-danger-light' : ''}`}>{formatCurrency(due, settings)}</td>
                                    <td className="p-3 text-center">{p.paymentStatus}</td>
                                    <td className="p-3 text-center">{p.status}</td>
                                    <td className="p-3 truncate max-w-xs">{p.notes}</td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default PurchaseReport;