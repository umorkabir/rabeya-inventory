import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const RegisterReport: React.FC = () => {
    const { sales, users } = useContext(DataContext);
    const { settings } = useSettings();
    const [userId, setUserId] = useState(users[0]?.id || '');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const registerData = useMemo(() => {
        const targetDate = new Date(date);
        const fromDate = new Date(targetDate); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(targetDate); toDate.setHours(23, 59, 59, 999);
        
        const selectedUser = users.find(u => u.id === userId);
        if (!selectedUser) return null;

        const userSales = sales.filter(s => {
            const saleDate = new Date(s.date);
            return s.soldBy === selectedUser.name && saleDate >= fromDate && saleDate <= toDate;
        });

        const summary = {
            totalSales: userSales.length,
            cash: userSales.filter(s=>s.paymentMethod === 'Cash').reduce((sum,s)=>sum + s.totalPaid, 0),
            card: userSales.filter(s=>s.paymentMethod === 'Card').reduce((sum,s)=>sum + s.totalPaid, 0),
            mobile: userSales.filter(s=>s.paymentMethod === 'Mobile Money').reduce((sum,s)=>sum + s.totalPaid, 0),
        };

        return { sales: userSales, summary };
    }, [userId, date, sales, users]);
    
    if(!registerData) return <div>Select a user.</div>

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Register Report</h1>
                    <p className="mt-1 text-slate-600">Summary of register activity for a user and date.</p>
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
                    <div><label className="text-sm">User</label><select value={userId} onChange={e => setUserId(e.target.value)} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">Select User</option>{users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
                    <div><label className="text-sm">Date</label><input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/></div>
                </div>
                <h2 className="text-xl font-semibold mb-4">Register Summary for {users.find(u=>u.id===userId)?.name} on {new Date(date).toLocaleDateString()}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg card-print-styles"><p className="text-sm">Total Sales</p><p className="text-2xl font-bold">{registerData.summary.totalSales}</p></div>
                    <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg card-print-styles"><p className="text-sm">Cash Payments</p><p className="text-2xl font-bold">{formatCurrency(registerData.summary.cash, settings)}</p></div>
                    <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg card-print-styles"><p className="text-sm">Card Payments</p><p className="text-2xl font-bold">{formatCurrency(registerData.summary.card, settings)}</p></div>
                    <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg card-print-styles"><p className="text-sm">Mobile Money</p><p className="text-2xl font-bold">{formatCurrency(registerData.summary.mobile, settings)}</p></div>
                </div>
                 <div className="mt-6 border-t dark:border-slate-700 pt-4">
                    <button onClick={() => setIsDetailsOpen(!isDetailsOpen)} className="font-semibold text-primary flex items-center gap-1 no-print">
                        {isDetailsOpen ? 'Hide' : 'Show'} Transaction Details
                        <Icon className={`w-4 h-4 transition-transform ${isDetailsOpen ? 'rotate-180' : ''}`}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg></Icon>
                    </button>
                    {(isDetailsOpen) && <div className="mt-2 overflow-x-auto print:overflow-visible"><table className="w-full text-left text-sm">
                        <thead><tr className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <th className="p-2">Time</th><th className="p-2">Invoice #</th><th className="p-2">Customer</th><th className="p-2">Method</th><th className="p-2 text-center">Items</th><th className="p-2 text-right">Amount</th>
                        </tr></thead><tbody>
                            {registerData.sales.map(s => <tr key={s.id} className="border-b dark:border-slate-700">
                                <td className="p-2">{new Date(s.date).toLocaleTimeString()}</td>
                                <td className="p-2">{s.invoiceId}</td>
                                <td className="p-2">{s.customerName}</td>
                                <td className="p-2">{s.paymentMethod}</td>
                                <td className="p-2 text-center">{s.products.reduce((sum, p) => sum + p.quantity, 0)}</td>
                                <td className="p-2 text-right">{formatCurrency(s.totalPaid, settings)}</td></tr>)}
                        </tbody></table></div>
                    }
                </div>
            </Card>
        </div>
    );
};

export default RegisterReport;