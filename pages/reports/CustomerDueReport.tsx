import React, { useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { calculateCustomerDue } from '../../utils/calculations';
import Icon from '../../components/Icon';
import Tooltip from '../../components/common/Tooltip';

const CustomerDueReport: React.FC = () => {
    const { customers, sales, saleReturns, customerPayments } = useContext(DataContext);
    const { settings } = useSettings();

    const customerDues = useMemo(() => {
        return customers.map(c => {
            const customerSales = sales.filter(s => s.customerId === c.id);
            const totalPurchases = customerSales.reduce((sum, s) => sum + s.amount, 0);
            const dueAmount = calculateCustomerDue(c, sales, saleReturns, customerPayments);
            const payments = customerPayments.filter(p => p.customerId === c.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            const lastPurchase = customerSales.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
            return {
                ...c,
                dueAmount,
                totalPurchases,
                lastPaymentDate: payments[0]?.date,
                lastPurchaseDate: lastPurchase?.date,
            };
        }).filter(c => c.dueAmount > 0.01)
          .sort((a,b) => b.dueAmount - a.dueAmount);
    }, [customers, sales, saleReturns, customerPayments]);
    
    const totalDue = customerDues.reduce((sum, c) => sum + c.dueAmount, 0);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Customer Due Report</h1>
                    <p className="mt-1 text-slate-600">List of all customers with outstanding balances.</p>
                </div>
                 <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="card-print-styles"><p className="text-sm text-slate-500">Total Outstanding Due</p><p className="text-2xl font-bold text-red-600">{formatCurrency(totalDue, settings)}</p></Card>
                <Card className="card-print-styles"><p className="text-sm text-slate-500">Customers with Dues</p><p className="text-2xl font-bold">{customerDues.length}</p></Card>
            </div>
            <Card className="p-0 card-print-styles">
                <div className="overflow-x-auto print:overflow-visible"><table className="w-full text-left text-sm">
                    <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
                        <th className="p-3 font-semibold uppercase text-slate-500">Customer</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Contact</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Credit Limit</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Purchases</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Due</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Last Purchase</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Last Payment</th>
                    </tr></thead>
                    <tbody>{customerDues.map(c => (
                        <tr key={c.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                            <td className="p-3 font-medium flex items-center gap-2">{c.name} {c.dueAmount > c.creditLimit && c.creditLimit > 0 && <Tooltip text="Credit limit exceeded!"><Icon className="w-5 h-5 text-red-500"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg></Icon></Tooltip>}</td>
                            <td className="p-3">{c.phone}</td>
                            <td className="p-3 text-right">{formatCurrency(c.creditLimit, settings)}</td>
                            <td className="p-3 text-right">{formatCurrency(c.totalPurchases, settings)}</td>
                            <td className="p-3 text-right font-bold text-red-600">{formatCurrency(c.dueAmount, settings)}</td>
                            <td className="p-3">{c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : 'N/A'}</td>
                            <td className="p-3">{c.lastPaymentDate ? new Date(c.lastPaymentDate).toLocaleDateString() : 'N/A'}</td>
                        </tr>))}
                    </tbody>
                </table></div>
            </Card>
        </div>
    );
};

export default CustomerDueReport;