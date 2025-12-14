import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';
import ActionDropdown from '../../components/common/ActionDropdown';

const KpiCard: React.FC<{ title: string, value: string | number }> = ({ title, value }) => (
    <Card className="p-4 card-print-styles">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </Card>
);

interface SupplierReportProps {
  onEditSupplier: (supplierId: string) => void;
}

const SupplierReport: React.FC<SupplierReportProps> = ({ onEditSupplier }) => {
    const { suppliers, purchases, supplierPayments, purchaseReturns } = useContext(DataContext);
    const { settings } = useSettings();
    const [searchTerm, setSearchTerm] = useState('');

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

            const due = s.openingBalance + totalPurchasesValue - totalPaymentsValue - totalReturnsValue;
            
            totalPurchaseAmount += totalPurchasesValue;
            totalPaid += totalPaymentsValue;
            totalReturned += totalReturnsValue;
            
            return {
                ...s,
                totalPurchases: totalPurchasesValue,
                purchaseCount: supplierPurchases.length,
                totalPayments: totalPaymentsValue,
                totalReturns: totalReturnsValue,
                dueAmount: due,
                lastPurchaseDate: supplierPurchases[0]?.purchaseDate
            };
        });
        
        const totalDue = totalPurchaseAmount - totalPaid - totalReturned + suppliers.reduce((sum, s) => sum + s.openingBalance, 0);

        return {
            supplierDetails,
            totalSuppliers: suppliers.length,
            totalPurchaseAmount,
            totalPaid: totalPaid,
            totalReturned: totalReturned,
            totalDue,
        };

    }, [suppliers, purchases, supplierPayments, purchaseReturns]);

    const filteredSupplierDetails = useMemo(() => {
        return reportData.supplierDetails.filter(s => 
            s.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.phone.includes(searchTerm)
        );
    }, [reportData.supplierDetails, searchTerm]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <header className="no-print">
                <h1 className="text-3xl font-bold">Supplier Report</h1>
                <p className="mt-1 text-text-secondary">
                    A comprehensive report of all supplier transactions, dues, and payments.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard title="Total Suppliers" value={reportData.totalSuppliers} />
                <KpiCard title="Total Purchase Amount" value={formatCurrency(reportData.totalPurchaseAmount, settings)} />
                <KpiCard title="Total Paid/Credited" value={formatCurrency(reportData.totalPaid + reportData.totalReturned, settings)} />
                <KpiCard title="Total Outstanding Due" value={formatCurrency(reportData.totalDue, settings)} />
            </div>

            <Card className="no-print">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <label htmlFor="show-entries" className="text-sm">Show</label>
                        <select id="show-entries" className="form-select !w-20 !py-1">
                            <option>25</option>
                            <option>50</option>
                            <option>100</option>
                        </select>
                        <span className="text-sm">entries</span>
                    </div>
                     <div className="flex items-center gap-4">
                        <div className="w-full sm:w-auto">
                            <input 
                                type="text"
                                placeholder="Search supplier..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-input !py-1"
                            />
                        </div>
                        <button onClick={handlePrint} className="btn btn-secondary !py-1 flex items-center gap-2">
                            <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                            <span>Print</span>
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="p-0 card-print-styles">
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-800">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Supplier</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Purchases</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Opening Bal.</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Purchase</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Payments</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Returns</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Due Amount</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center no-print">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredSupplierDetails.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                    <td className="p-3 font-medium text-slate-900 dark:text-slate-200">{s.company}</td>
                                    <td className="p-3 text-center">{s.purchaseCount}</td>
                                    <td className="p-3 text-right">{formatCurrency(s.openingBalance, settings)}</td>
                                    <td className="p-3 text-right">{formatCurrency(s.totalPurchases, settings)}</td>
                                    <td className="p-3 text-right text-green-600">{formatCurrency(s.totalPayments, settings)}</td>
                                    <td className="p-3 text-right text-yellow-600">{formatCurrency(s.totalReturns, settings)}</td>
                                    <td className="p-3 text-right font-bold text-danger">{formatCurrency(s.dueAmount, settings)}</td>
                                    <td className="p-3 text-center no-print">
                                        <ActionDropdown actions={[
                                            { label: 'Edit', onClick: () => onEditSupplier(s.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                                        ]} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                         <tfoot className="border-t-2 bg-slate-100 dark:bg-slate-800 dark:border-slate-700">
                             <tr className="font-bold text-slate-900 dark:text-slate-100">
                                <td className="p-4 text-right" colSpan={6}>Grand Total Due</td>
                                <td className="p-4 text-right text-lg">{formatCurrency(reportData.totalDue, settings)}</td>
                                <td className="no-print"></td>
                             </tr>
                         </tfoot>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default SupplierReport;