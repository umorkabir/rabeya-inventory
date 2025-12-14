import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
  <Card className="p-4 card-print-styles">
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const ProfitLossReport: React.FC = () => {
    const { sales, expenses, saleReturns } = useContext(DataContext);
    const { settings } = useSettings();
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const [dateRange, setDateRange] = useState({ from: thirtyDaysAgo.toISOString().split('T')[0], to: new Date().toISOString().split('T')[0] });

    const reportData = useMemo(() => {
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to);
        toDate.setHours(23, 59, 59, 999);

        const filteredSales = sales.filter(s => {
            const saleDate = new Date(s.date);
            return saleDate >= fromDate && saleDate <= toDate;
        });

        const filteredExpenses = expenses.filter(e => {
            const expenseDate = new Date(e.date);
            return expenseDate >= fromDate && expenseDate <= toDate;
        });
        
        const filteredReturns = saleReturns.filter(r => {
            const returnDate = new Date(r.date);
            return returnDate >= fromDate && returnDate <= toDate;
        });
        
        const totalRevenue = filteredSales.reduce((sum, s) => sum + s.subtotal, 0);
        const totalDiscounts = filteredSales.reduce((sum, s) => sum + (s.discountAmount || 0), 0);
        const cogs = filteredSales.flatMap(s => s.products).reduce((sum, p) => sum + (p.unitCost * p.quantity), 0);
        const grossProfit = totalRevenue - cogs;
        const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
        const totalReturnsAmount = filteredReturns.reduce((sum, r) => sum + r.refundAmount, 0);
        const netProfit = grossProfit - totalExpenses - totalDiscounts - totalReturnsAmount;
        
        const profitByCategory = filteredSales.reduce((acc, sale) => {
            sale.products.forEach(p => {
                // This is a simplification; needs product data to get category
                const category = 'Unknown'; 
                if(!acc[category]) acc[category] = { revenue: 0, cogs: 0, profit: 0 };
                const revenue = p.unitPrice * p.quantity;
                const cost = p.unitCost * p.quantity;
                acc[category].revenue += revenue;
                acc[category].cogs += cost;
                acc[category].profit += (revenue - cost);
            });
            return acc;
        }, {} as Record<string, {revenue: number, cogs: number, profit: number}>);


        return { totalRevenue, cogs, grossProfit, totalExpenses, netProfit, totalDiscounts, totalReturnsAmount, profitByCategory };
    }, [dateRange, sales, expenses, saleReturns]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Profit & Loss Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Analyze your business's profitability.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <Card className="p-4">
                <div className="flex gap-4 mb-4 pb-4 border-b dark:border-slate-700 no-print">
                     <div>
                        <label className="text-sm font-medium">From Date</label>
                        <input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/>
                    </div>
                     <div>
                        <label className="text-sm font-medium">To Date</label>
                        <input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KpiCard title="Total Revenue (Sales)" value={formatCurrency(reportData.totalRevenue, settings)} />
                    <KpiCard title="Cost of Goods Sold" value={formatCurrency(reportData.cogs, settings)} />
                    <KpiCard title="Gross Profit" value={formatCurrency(reportData.grossProfit, settings)} />
                    <KpiCard title="Total Discounts" value={formatCurrency(reportData.totalDiscounts, settings)} />
                    <KpiCard title="Total Sale Returns" value={formatCurrency(reportData.totalReturnsAmount, settings)} />
                    <KpiCard title="Total Expenses" value={formatCurrency(reportData.totalExpenses, settings)} />
                    <Card className="p-4 card-print-styles"><p className="text-sm font-medium text-slate-500">Net Profit / Loss</p><p className={`text-3xl font-bold ${reportData.netProfit >= 0 ? 'text-accent-600 dark:text-accent-400' : 'text-danger-600 dark:text-danger-400'}`}>{formatCurrency(reportData.netProfit, settings)}</p></Card>
                </div>
            </Card>
        </div>
    );
};

export default ProfitLossReport;
