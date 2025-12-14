import React, { useState, useContext, useMemo, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';

const PaymentReport: React.FC = () => {
    const { sales, customerPayments } = useContext(DataContext);
    const { settings } = useSettings();
    const { mode, theme } = useTheme();
    
    const [chartColors, setChartColors] = useState({ text: '#64748b', primary: 'hsl(225, 80%, 60%)', accent: 'hsl(160, 100%, 35%)', warning: 'hsl(38, 95%, 50%)' });

    useEffect(() => {
        const rootStyle = getComputedStyle(document.documentElement);
        setChartColors({
            text: rootStyle.getPropertyValue('--text-secondary').trim(),
            primary: rootStyle.getPropertyValue('--primary').trim(),
            accent: rootStyle.getPropertyValue('--accent').trim(),
            warning: rootStyle.getPropertyValue('--warning').trim(),
        });
    }, [mode, theme]);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });

    const allPayments = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);
        
        const salePayments = sales.filter(s => { const d = new Date(s.date); return d >= fromDate && d <= toDate && s.totalPaid > 0; })
                                  .map(s => ({
                                    id: s.id, date: s.date, type: 'Sale', customerId: s.customerId, customerName: s.customerName, 
                                    details: `Payment for Invoice ${s.invoiceId}`, method: s.paymentMethod, amount: s.totalPaid
                                  }));
        
        const directPayments = customerPayments.filter(p => { const d = new Date(p.date); return d >= fromDate && d <= toDate; })
                                               .map(p => ({
                                                id: p.id, date: p.date, type: 'Payment', customerId: p.customerId, customerName: p.customerName,
                                                details: p.notes || 'Direct Payment', method: p.paymentMethod, amount: p.amount
                                               }));
                                               
        return [...salePayments, ...directPayments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [dateRange, sales, customerPayments]);
    
    const summary = useMemo(() => {
        const total = allPayments.reduce((sum, p) => sum + p.amount, 0);
        const byMethod = new Map<string, number>();
        allPayments.forEach(p => byMethod.set(p.method, (byMethod.get(p.method) || 0) + p.amount));
        const chartData = Array.from(byMethod.entries()).map(([name, value]) => ({ name, value }));
        return { total, chartData, count: allPayments.length };
    }, [allPayments]);

    const COLORS = [chartColors.primary, chartColors.accent, chartColors.warning];

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Payment Report</h1>
                    <p className="mt-1 text-slate-600">Analyze all payments received.</p>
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 overflow-x-auto print:overflow-visible">
                        <table className="w-full text-left text-sm">
                            <thead><tr className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                                <th className="p-3 font-semibold uppercase text-slate-500">Date</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Customer</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Details</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Method</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Amount</th></tr></thead>
                            <tbody>{allPayments.map(p => <tr key={p.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                                <td className="p-3">{new Date(p.date).toLocaleString()}</td>
                                <td className="p-3"><p>{p.customerName}</p><p className="text-xs font-mono text-slate-500">{p.customerId}</p></td>
                                <td className="p-3">{p.details}</td>
                                <td className="p-3">{p.method}</td>
                                <td className="p-3 text-right font-medium">{formatCurrency(p.amount, settings)}</td>
                            </tr>)}</tbody>
                        </table>
                    </div>
                    <div className="lg:col-span-1 print-chart"><h3 className="text-lg font-semibold mb-2">Payments by Method</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart><Pie data={summary.chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {summary.chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}</Pie>
                                <Tooltip 
                                    formatter={(v: number) => formatCurrency(v, settings)}
                                    contentStyle={{
                                        backgroundColor: 'var(--bg-card)',
                                        borderColor: 'var(--border)',
                                        borderRadius: 'var(--radius)'
                                    }}
                                />
                                <Legend wrapperStyle={{ color: chartColors.text }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default PaymentReport;