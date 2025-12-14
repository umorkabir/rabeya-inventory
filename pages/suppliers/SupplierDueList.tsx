import React, { useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

const SupplierDueList: React.FC = () => {
    const { suppliers, purchases, supplierPayments, purchaseReturns } = useContext(DataContext);
    const { settings } = useSettings();

    const supplierDues = useMemo(() => {
        return suppliers.map(s => {
            const totalPurchases = purchases
                .filter(p => p.supplierId === s.id)
                .reduce((sum, p) => sum + p.totalCost, 0);
            
            const totalPayments = supplierPayments
                .filter(p => p.supplierId === s.id)
                .reduce((sum, p) => sum + p.amount, 0);

            const totalReturns = purchaseReturns
                .filter(r => r.supplierId === s.id)
                .reduce((sum, r) => sum + r.returnAmount, 0);
            
            const due = s.openingBalance + totalPurchases - totalPayments - totalReturns;

            return {
                ...s,
                dueAmount: due,
            };
        })
        .filter(s => s.dueAmount > 0.01) // Only show suppliers with a due balance
        .sort((a, b) => b.dueAmount - a.dueAmount);
    }, [suppliers, purchases, supplierPayments, purchaseReturns]);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Supplier Due List</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    A list of all suppliers with outstanding payments.
                </p>
            </header>
            <Card className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-slate-50 dark:bg-slate-700/50 dark:border-slate-700">
                            <tr>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Company</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Contact Person</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Phone</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-right">Due Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {supplierDues.map(supplier => (
                                <tr key={supplier.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{supplier.company}</td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">{supplier.name}</td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">{supplier.phone}</td>
                                    <td className="p-4 text-right font-bold text-lg text-danger-dark dark:text-danger-light">
                                        {formatCurrency(supplier.dueAmount, settings)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {supplierDues.length === 0 && <p className="text-center py-12 text-slate-500 dark:text-slate-400">No outstanding dues found.</p>}
                </div>
            </Card>
        </div>
    );
};

export default SupplierDueList;