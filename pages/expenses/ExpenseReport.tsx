import React, { useState, useContext, useMemo, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const KpiCard: React.FC<{ title: string; value: string | number }> = ({ title, value }) => (
  <Card className="p-6">
    <p className="text-sm font-medium text-text-secondary">{title}</p>
    <p className="text-2xl font-bold text-text-primary mt-2">{value}</p>
  </Card>
);

const ExpenseReport: React.FC = () => {
    const { expenses, expenseCategories } = useContext(DataContext);
    const { settings } = useSettings();
    // FIX: Destructured `mode` from `useTheme` and added `useEffect` to dynamically get theme colors, avoiding hardcoded values.
    const { mode } = useTheme();
    const [chartTextColor, setChartTextColor] = useState('rgb(100 116 139)');

    useEffect(() => {
        const rootStyle = getComputedStyle(document.documentElement);
        setChartTextColor(rootStyle.getPropertyValue('--text-secondary').trim());
    }, [mode]);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });
    const [categoryId, setCategoryId] = useState('');

    const filteredExpenses = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);
        return expenses.filter(e => {
            const expenseDate = new Date(e.date);
            const categoryMatch = !categoryId || e.categoryId === categoryId;
            return expenseDate >= fromDate && expenseDate <= toDate && categoryMatch;
        }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [expenses, dateRange, categoryId]);

    const summary = useMemo(() => {
        const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
        const byCategory = new Map<string, number>();
        filteredExpenses.forEach(e => {
            byCategory.set(e.categoryName, (byCategory.get(e.categoryName) || 0) + e.amount);
        });
        const chartData = Array.from(byCategory.entries()).map(([name, value]) => ({ name, value }));
        return { total, transactionCount: filteredExpenses.length, chartData };
    }, [filteredExpenses]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className="space-y-6">
            <header><h1 className="text-3xl font-bold">Expense Report</h1><p className="mt-1 text-text-secondary">Track and analyze business expenses.</p></header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <KpiCard title="Total Expenses" value={formatCurrency(summary.total, settings)} />
                <KpiCard title="Total Transactions" value={summary.transactionCount} />
            </div>

            <Card>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 pb-4 border-b border-border">
                    <div><label className="text-sm font-medium">From</label><input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} className="form-input mt-1 w-full"/></div>
                    <div><label className="text-sm font-medium">To</label><input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} className="form-input mt-1 w-full"/></div>
                    <div><label className="text-sm font-medium">Category</label><select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-select mt-1 w-full"><option value="">All</option>{expenseCategories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 overflow-x-auto">
                        <table>
                            <thead><tr>
                                <th>Date</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th className="text-right">Amount</th></tr></thead>
                            <tbody>{filteredExpenses.map(e => <tr key={e.id}>
                                <td>{new Date(e.date).toLocaleDateString()}</td>
                                <td>{e.title}</td><td>{e.categoryName}</td>
                                <td className="text-right font-medium">{formatCurrency(e.amount, settings)}</td></tr>)}</tbody>
                        </table>
                    </div>
                    <div className="lg:col-span-1"><h3 className="text-lg font-semibold mb-2">Expenses by Category</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart><Pie data={summary.chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                {summary.chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}</Pie>
                                <Tooltip 
                                    formatter={(v: number) => formatCurrency(v, settings)}
                                    contentStyle={{
                                        backgroundColor: 'var(--bg-card)',
                                        borderColor: 'var(--border)',
                                        borderRadius: 'var(--radius)'
                                    }}
                                />
                                <Legend wrapperStyle={{ color: chartTextColor }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ExpenseReport;