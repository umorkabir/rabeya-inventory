
import React, { useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string, value: string | number }> = ({ title, value }) => (
    <Card className="p-4 card-print-styles">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </Card>
);


const SupplierReport: React.FC = () => {
    const { suppliers, purchases, supplierPayments, purchaseReturns } = useContext(DataContext);
    const { settings } = useSettings();

    const reportData = useMemo(() => {
        let totalPurchaseAmount = 0;
        let totalPaid = 0;
        let totalReturned = 0;
        
        const supplierDetails = suppliers.map(s => {
            const supplierPurchases = purchases.filter(p => p.supplierId === s.id).sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
            const supplierSpecificPayments = supplierPayments.filter(p => p.supplierId === s.id);
            const supplierReturns = purchaseReturns.filter(r => r.supplierId === s.id);
            
            const totalPurchasesValue = supplierPurchases.reduce((sum, p) => sum + p.totalCost, 0);
            const totalPaymentsValue = supplierSpecificPayments.reduce((sum, p) => sum + p.amount, 0);
            const totalReturnsValue = supplierReturns.reduce((sum, r) => sum + r.returnAmount, 0);

            const finalPayments = totalPaymentsValue + totalReturnsValue;
            const due = s.openingBalance + totalPurchasesValue - finalPayments;
            
            totalPurchaseAmount += totalPurchasesValue;
            totalPaid += totalPaymentsValue;
            totalReturned += totalReturnsValue;
            
            return {
                ...s,
                totalPurchases: totalPurchasesValue,
                purchaseCount: supplierPurchases.length,
                totalPayments: finalPayments,
                dueAmount: due,
                lastPurchaseDate: supplierPurchases[0]?.purchaseDate
            };
        });
        
        const totalDue = totalPurchaseAmount - (totalPaid + totalReturned) + suppliers.reduce((sum, s) => sum + s.openingBalance, 0);

        return {
            supplierDetails,
            totalSuppliers: suppliers.length,
            totalPurchaseAmount,
            totalPaid: totalPaid + totalReturned,
            totalDue,
        };

    }, [suppliers, purchases, supplierPayments, purchaseReturns]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Supplier Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">
                        A comprehensive report of all supplier transactions, dues, and payments.
                    </p>
                </div>
                 <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="Total Suppliers" value={reportData.totalSuppliers} />
                <KpiCard title="Total Purchase Amount" value={formatCurrency(reportData.totalPurchaseAmount, settings)} />
                <KpiCard title="Total Paid/Credited" value={formatCurrency(reportData.totalPaid, settings)} />
                <KpiCard title="Total Outstanding Due" value={formatCurrency(reportData.totalDue, settings)} />
            </div>

            <Card className="p-0 card-print-styles">
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-800">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Supplier</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Contact Person</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Phone</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Address</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Total Purchases</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Last Purchase</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Purchase Value</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Paid/Credited</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Due Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reportData.supplierDetails.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                    <td className="p-3 font-medium text-slate-900 dark:text-slate-200">{s.company}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{s.name}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{s.phone}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{s.address}</td>
                                    <td className="p-3 text-center">{s.purchaseCount}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{s.lastPurchaseDate ? new Date(s.lastPurchaseDate).toLocaleDateString() : 'N/A'}</td>
                                    <td className="p-3 text-right">{formatCurrency(s.totalPurchases, settings)}</td>
                                    <td className="p-3 text-right text-success-dark dark:text-success-light">{formatCurrency(s.totalPayments, settings)}</td>
                                    <td className="p-3 text-right font-bold text-danger-dark dark:text-danger-light">{formatCurrency(s.dueAmount, settings)}</td>
                                </tr>
                            ))}
                        </tbody>
                         <tfoot className="border-t-2 bg-slate-100 dark:bg-slate-800 dark:border-slate-700">
                             <tr className="font-bold text-slate-900 dark:text-slate-100">
                                <td className="p-4 text-right" colSpan={8}>Grand Total Due</td>
                                <td className="p-4 text-right text-lg">{formatCurrency(reportData.totalDue, settings)}</td>
                             </tr>
                         </tfoot>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default SupplierReport;
