import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const SalesByUserReport: React.FC = () => {
    const { sales, users } = useContext(DataContext);
    const { settings } = useSettings();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });

    const userSalesData = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);
        
        const filteredSales = sales.filter(s => { const d = new Date(s.date); return d >= fromDate && d <= toDate; });
        
        const dataByUser = new Map<string, { name: string, salesCount: number, totalRevenue: number, totalProfit: number, totalItemsSold: number, totalDiscounts: number }>();
        
        users.forEach(u => dataByUser.set(u.name, { name: u.name, salesCount: 0, totalRevenue: 0, totalProfit: 0, totalItemsSold: 0, totalDiscounts: 0 }));

        filteredSales.forEach(s => {
            const userName = s.soldBy || 'Unknown';
            const userData = dataByUser.get(userName) || { name: userName, salesCount: 0, totalRevenue: 0, totalProfit: 0, totalItemsSold: 0, totalDiscounts: 0 };
            
            userData.salesCount += 1;
            userData.totalRevenue += s.amount;
            const cogs = s.products.reduce((sum, p) => sum + p.unitCost * p.quantity, 0);
            userData.totalProfit += (s.subtotal - cogs);
            userData.totalItemsSold += s.products.reduce((sum, p) => sum + p.quantity, 0);
            userData.totalDiscounts += s.discountAmount || 0;

            dataByUser.set(userName, userData);
        });

        return Array.from(dataByUser.values()).sort((a,b) => b.totalRevenue - a.totalRevenue);
    }, [dateRange, sales, users]);
    
    const topPerformer = userSalesData[0]?.name || 'N/A';

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Sales by User Report</h1>
                    <p className="mt-1 text-slate-600">Track sales performance for each staff member.</p>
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
                <div className="mb-6"><KpiCard title="Top Performer" value={topPerformer} color="border-blue-500" /></div>
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
                            <th className="p-3 font-semibold uppercase text-slate-500">User</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Total Sales</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Items Sold</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Revenue</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Discounts Given</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Profit</th>
                            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Avg. Sale Value</th></tr></thead>
                        <tbody>{userSalesData.map(u => {
                            const avgSale = u.salesCount > 0 ? u.totalRevenue / u.salesCount : 0;
                            return (<tr key={u.name} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                                <td className="p-3 font-medium">{u.name}</td>
                                <td className="p-3 text-center font-bold">{u.salesCount}</td>
                                <td className="p-3 text-center">{u.totalItemsSold}</td>
                                <td className="p-3 text-right">{formatCurrency(u.totalRevenue, settings)}</td>
                                <td className="p-3 text-right">{formatCurrency(u.totalDiscounts, settings)}</td>
                                <td className={`p-3 text-right font-medium ${u.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(u.totalProfit, settings)}</td>
                                <td className="p-3 text-right">{formatCurrency(avgSale, settings)}</td>
                            </tr>)
                        })}</tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default SalesByUserReport;