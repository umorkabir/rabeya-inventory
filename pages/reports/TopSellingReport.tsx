import React, { useState, useContext, useMemo, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';

const TopSellingReport: React.FC = () => {
    const { sales } = useContext(DataContext);
    const { settings } = useSettings();
    const { mode, theme } = useTheme();
    const [chartColors, setChartColors] = useState({ text: '#64748b', primary: 'hsl(225, 80%, 60%)' });

    useEffect(() => {
        const rootStyle = getComputedStyle(document.documentElement);
        setChartColors({
            text: rootStyle.getPropertyValue('--text-secondary').trim(),
            primary: rootStyle.getPropertyValue('--primary').trim(),
        });
    }, [mode, theme]);

    const [sortKey, setSortKey] = useState<'revenue' | 'quantity'>('revenue');
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });

    const productPerformance = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);

        const performanceMap = new Map<string, { name: string, quantity: number, revenue: number, cogs: number }>();
        sales.filter(s => { const d = new Date(s.date); return d >= fromDate && d <= toDate; })
             .flatMap(s => s.products)
             .forEach(p => {
                const key = `${p.medicineName} (${p.variationName})`;
                const current = performanceMap.get(key) || { name: key, quantity: 0, revenue: 0, cogs: 0 };
                current.quantity += p.quantity;
                current.revenue += p.unitPrice * p.quantity;
                current.cogs += p.unitCost * p.quantity;
                performanceMap.set(key, current);
             });
        
        return Array.from(performanceMap.values()).sort((a,b) => b[sortKey] - a[sortKey]);
    }, [sales, dateRange, sortKey]);

    const top10Data = productPerformance.slice(0, 10).reverse();

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Top Selling Products</h1>
                    <p className="mt-1 text-slate-600">Discover your best-selling products.</p>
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
                    <div><label className="text-sm">Sort By</label><select value={sortKey} onChange={e => setSortKey(e.target.value as any)} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="revenue">Revenue</option><option value="quantity">Quantity</option></select></div>
                </div>
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="print-chart"><h3 className="text-lg font-semibold mb-2">Top 10 Products by {sortKey}</h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={top10Data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false}/>
                                <XAxis type="number" tick={{ fill: chartColors.text, fontSize: 12 }} tickFormatter={v => sortKey === 'revenue' ? formatCurrency(v, settings) : v} />
                                <YAxis dataKey="name" type="category" tick={{ fill: chartColors.text, fontSize: 10 }} width={120} />
                                <Tooltip formatter={(v: number) => sortKey === 'revenue' ? formatCurrency(v, settings) : v} cursor={{fill: 'rgba(128, 128, 128, 0.1)'}}/>
                                <Bar dataKey={sortKey} fill={chartColors.primary} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="overflow-x-auto print:overflow-visible">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">#</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Product</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Qty</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Revenue</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">COGS</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Profit</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Margin</th>
                            </tr></thead><tbody>
                            {productPerformance.map((p, i) => {
                                const profit = p.revenue - p.cogs;
                                const margin = p.revenue > 0 ? (profit / p.revenue) * 100 : 0;
                                return (<tr key={p.name} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                                    <td className="p-3 text-center">{i + 1}</td>
                                    <td className="p-3">{p.name}</td>
                                    <td className="p-3 text-center font-bold">{p.quantity}</td>
                                    <td className="p-3 text-right">{formatCurrency(p.revenue, settings)}</td>
                                    <td className="p-3 text-right">{formatCurrency(p.cogs, settings)}</td>
                                    <td className={`p-3 text-right font-medium ${profit >= 0 ? 'text-accent-600 dark:text-accent-400' : 'text-danger-600 dark:text-danger-400'}`}>{formatCurrency(profit, settings)}</td>
                                    <td className="p-3 text-right">{margin.toFixed(1)}%</td>
                                </tr>)
                            })}</tbody>
                        </table>
                    </div>
                 </div>
            </Card>
        </div>
    );
};

export default TopSellingReport;