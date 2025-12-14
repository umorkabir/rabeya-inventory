import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { Sale } from '../../types';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

type ViewLevel = 'month' | 'day' | 'transactions';

const KpiCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
  <Card className="p-4 card-print-styles">
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const SalesReport: React.FC = () => {
    const { sales, customers, users, stores, saleReturns } = useContext(DataContext);
    const { settings } = useSettings();
    
    const [viewLevel, setViewLevel] = useState<ViewLevel>('month');
    const [selectedMonth, setSelectedMonth] = useState<string | null>(null); // e.g., '2023-07'
    const [selectedDay, setSelectedDay] = useState<string | null>(null); // e.g., '2023-07-25'
    
    const [dateRange, setDateRange] = useState({ 
        from: new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString().split('T')[0], 
        to: new Date().toISOString().split('T')[0] 
    });

    const filteredSales = useMemo(() => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateRange.to); toDate.setHours(23, 59, 59, 999);
        return sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate >= fromDate && saleDate <= toDate;
        }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [sales, dateRange]);

    const monthlySummary = useMemo(() => {
        const summary = new Map<string, { month: string, totalAmount: number, totalPaid: number, totalProfit: number, salesCount: number, totalDiscounts: number, totalTax: number, totalItems: number }>();
        filteredSales.forEach(sale => {
            const month = sale.date.substring(0, 7); // YYYY-MM
            const current = summary.get(month) || { month, totalAmount: 0, totalPaid: 0, totalProfit: 0, salesCount: 0, totalDiscounts: 0, totalTax: 0, totalItems: 0 };
            const cogs = sale.products.reduce((sum, p) => sum + (p.unitCost * p.quantity), 0);
            
            current.totalAmount += sale.amount;
            current.totalPaid += sale.totalPaid;
            current.totalProfit += (sale.subtotal - cogs - (sale.discountAmount || 0));
            current.salesCount += 1;
            current.totalDiscounts += sale.discountAmount || 0;
            current.totalTax += sale.taxAmount || 0;
            current.totalItems += sale.products.reduce((sum, p) => sum + p.quantity, 0);

            summary.set(month, current);
        });
        return Array.from(summary.values()).sort((a,b) => b.month.localeCompare(a.month));
    }, [filteredSales]);

    const dailySummary = useMemo(() => {
        if (!selectedMonth) return [];
        const summary = new Map<string, { day: string, totalAmount: number, totalPaid: number, totalProfit: number, salesCount: number, totalDiscounts: number, totalTax: number, totalItems: number }>();
        filteredSales.filter(s => s.date.startsWith(selectedMonth)).forEach(sale => {
            const day = sale.date.substring(0, 10); // YYYY-MM-DD
            const current = summary.get(day) || { day, totalAmount: 0, totalPaid: 0, totalProfit: 0, salesCount: 0, totalDiscounts: 0, totalTax: 0, totalItems: 0 };
            const cogs = sale.products.reduce((sum, p) => sum + (p.unitCost * p.quantity), 0);
            
            current.totalAmount += sale.amount;
            current.totalPaid += sale.totalPaid;
            current.totalProfit += (sale.subtotal - cogs - (sale.discountAmount || 0));
            current.salesCount += 1;
            current.totalDiscounts += sale.discountAmount || 0;
            current.totalTax += sale.taxAmount || 0;
            current.totalItems += sale.products.reduce((sum, p) => sum + p.quantity, 0);

            summary.set(day, current);
        });
        return Array.from(summary.values()).sort((a,b) => b.day.localeCompare(a.day));
    }, [filteredSales, selectedMonth]);
    
    const transactionDetails = useMemo(() => {
        if (!selectedDay) return [];
        return filteredSales.filter(s => s.date.startsWith(selectedDay)).map(s => {
            const cogs = s.products.reduce((sum, p) => sum + (p.unitCost * p.quantity), 0);
            const profit = s.subtotal - cogs - (s.discountAmount || 0);
            const storeName = stores.find(store => store.id === s.storeId)?.name || 'N/A';
            return { ...s, profit, storeName };
        });
    }, [filteredSales, selectedDay, stores]);

    const drillDown = (level: ViewLevel, value: string) => {
        if (level === 'day') {
            setSelectedMonth(value);
            setViewLevel('day');
        } else if (level === 'transactions') {
            setSelectedDay(value);
            setViewLevel('transactions');
        }
    };

    const goBack = (level: ViewLevel) => {
        if (level === 'month') {
            setViewLevel('month');
            setSelectedMonth(null);
            setSelectedDay(null);
        } else if (level === 'day') {
            setViewLevel('day');
            setSelectedDay(null);
        }
    };
    
    const Breadcrumbs = () => (
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-4">
            <button onClick={() => goBack('month')} className="hover:text-primary">Monthly Report</button>
            {selectedMonth && <><span className="text-slate-400">/</span><button onClick={() => goBack('day')} className="hover:text-primary">{new Date(selectedMonth+'-02').toLocaleString('default', { month: 'long', year: 'numeric' })}</button></>}
            {selectedDay && <><span className="text-slate-400">/</span><span className="text-slate-700 dark:text-slate-300">{new Date(selectedDay+'T12:00:00').toLocaleDateString()}</span></>}
        </div>
    );
    
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">Interactive Sales Report</h1>
                <p className="mt-1 text-slate-600">Click on rows to drill down for more details.</p>
            </header>
            
            <Card className="no-print">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="text-sm font-medium">From Date</label><input type="date" value={dateRange.from} onChange={e => setDateRange(prev => ({...prev, from: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/></div>
                    <div><label className="text-sm font-medium">To Date</label><input type="date" value={dateRange.to} onChange={e => setDateRange(prev => ({...prev, to: e.target.value}))} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"/></div>
                </div>
            </Card>

            <Card className="p-0 card-print-styles">
                <div className="p-4"><Breadcrumbs /></div>
                <div className="overflow-x-auto print:overflow-visible">
                    {viewLevel === 'month' && <MonthlyView data={monthlySummary} onDrillDown={drillDown} settings={settings} />}
                    {viewLevel === 'day' && <DailyView data={dailySummary} onDrillDown={drillDown} settings={settings} />}
                    {viewLevel === 'transactions' && <TransactionView data={transactionDetails} settings={settings} />}
                </div>
            </Card>
        </div>
    );
};

const MonthlyView = ({ data, onDrillDown, settings }: any) => (
    <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
            <th className="p-3 font-semibold uppercase text-slate-500">Month</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Sales Count</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Items Sold</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Amount</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Discounts</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Tax</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Paid</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Gross Profit</th>
        </tr></thead>
        <tbody>{data.map((row: any) => (<tr key={row.month} onClick={() => onDrillDown('day', row.month)} className="border-b dark:border-slate-700 hover:bg-primary/5 cursor-pointer">
            <td className="p-3 font-medium">{new Date(row.month+'-02').toLocaleString('default', { month: 'long', year: 'numeric' })}</td>
            <td className="p-3 text-center">{row.salesCount}</td>
            <td className="p-3 text-center">{row.totalItems}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalAmount, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalDiscounts, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalTax, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalPaid, settings)}</td>
            <td className={`p-3 text-right font-medium ${row.totalProfit >= 0 ? 'text-accent-600' : 'text-danger-600'}`}>{formatCurrency(row.totalProfit, settings)}</td>
        </tr>))}</tbody>
    </table>
);

const DailyView = ({ data, onDrillDown, settings }: any) => (
     <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
            <th className="p-3 font-semibold uppercase text-slate-500">Date</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Sales Count</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-center">Items Sold</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Amount</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Discounts</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Tax</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Paid</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Gross Profit</th>
        </tr></thead>
        <tbody>{data.map((row: any) => (<tr key={row.day} onClick={() => onDrillDown('transactions', row.day)} className="border-b dark:border-slate-700 hover:bg-primary/5 cursor-pointer">
            <td className="p-3 font-medium">{new Date(row.day+'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
            <td className="p-3 text-center">{row.salesCount}</td>
            <td className="p-3 text-center">{row.totalItems}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalAmount, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalDiscounts, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalTax, settings)}</td>
            <td className="p-3 text-right">{formatCurrency(row.totalPaid, settings)}</td>
            <td className={`p-3 text-right font-medium ${row.totalProfit >= 0 ? 'text-accent-600' : 'text-danger-600'}`}>{formatCurrency(row.totalProfit, settings)}</td>
        </tr>))}</tbody>
    </table>
);

const TransactionView = ({ data, settings }: any) => (
     <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700"><tr>
            <th className="p-3 font-semibold uppercase text-slate-500">Time</th>
            <th className="p-3 font-semibold uppercase text-slate-500">Invoice ID</th>
            <th className="p-3 font-semibold uppercase text-slate-500">Customer</th>
            <th className="p-3 font-semibold uppercase text-slate-500">Sold By</th>
            <th className="p-3 font-semibold uppercase text-slate-500">Store</th>
            <th className="p-3 font-semibold uppercase text-slate-500">Payment Status</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Amount</th>
            <th className="p-3 font-semibold uppercase text-slate-500 text-right">Profit</th>
        </tr></thead>
        <tbody>{data.map((sale: Sale & { profit: number, storeName: string }) => (<tr key={sale.id} className="border-b dark:border-slate-700">
            <td className="p-3">{new Date(sale.date).toLocaleTimeString()}</td>
            <td className="p-3 font-mono">{sale.invoiceId}</td>
            <td className="p-3">{sale.customerName}</td>
            <td className="p-3">{sale.soldBy}</td>
            <td className="p-3">{sale.storeName}</td>
            <td className="p-3">{sale.paymentStatus}</td>
            <td className="p-3 text-right font-medium">{formatCurrency(sale.amount, settings)}</td>
            <td className={`p-3 text-right font-medium ${sale.profit >= 0 ? 'text-accent-600' : 'text-danger-600'}`}>{formatCurrency(sale.profit, settings)}</td>
        </tr>))}</tbody>
    </table>
);


export default SalesReport;