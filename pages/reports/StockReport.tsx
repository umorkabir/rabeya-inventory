import React, { useState, useContext, useMemo, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import StockStatusBadge from '../../components/common/StockStatusBadge';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const StockReport: React.FC = () => {
    const { products, categories, manufacturers, stores } = useContext(DataContext);
    const { settings } = useSettings();
    const { mode, theme } = useTheme();
    const [chartColors, setChartColors] = useState({ text: '#64748b', primary: 'hsl(225, 80%, 60%)', accent: 'hsl(160, 100%, 35%)', warning: 'hsl(38, 95%, 50%)', danger: 'hsl(350, 75%, 55%)' });

    useEffect(() => {
        const rootStyle = getComputedStyle(document.documentElement);
        setChartColors({
            text: rootStyle.getPropertyValue('--text-secondary').trim(),
            primary: rootStyle.getPropertyValue('--primary').trim(),
            accent: rootStyle.getPropertyValue('--accent').trim(),
            warning: rootStyle.getPropertyValue('--warning').trim(),
            danger: rootStyle.getPropertyValue('--danger').trim(),
        });
    }, [mode, theme]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ category: '', brand: '' });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const flatProductData = useMemo(() => {
        return products.flatMap(p => 
            p.variations.map(v => {
                const stockPerStore: { [storeId: string]: number } = {};
                stores.forEach(store => {
                    stockPerStore[store.id] = v.batches.reduce((sum, b) => sum + (b.stockByStore[store.id] || 0), 0);
                });

                const totalStock = Object.values(stockPerStore).reduce((sum, count) => sum + count, 0);
                const stockValue = totalStock * v.costPrice;
                return {
                    id: v.id,
                    productName: p.name,
                    variationName: v.name,
                    sku: v.sku,
                    category: p.category,
                    brand: p.brand,
                    genericName: p.genericName,
                    totalStock,
                    stockPerStore,
                    costPrice: v.costPrice,
                    stockValue: stockValue,
                    reorderPoint: v.reorderPoint
                }
            })
        );
    }, [products, stores]);

    const filteredProducts = useMemo(() => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        return flatProductData.filter(p => {
            const categoryMatch = !filters.category || p.category === filters.category;
            const brandMatch = !filters.brand || p.brand === filters.brand;
            const searchMatch = searchTerm === '' ||
                p.productName.toLowerCase().includes(lowerSearchTerm) ||
                p.variationName.toLowerCase().includes(lowerSearchTerm) ||
                p.sku.toLowerCase().includes(lowerSearchTerm) ||
                p.genericName.toLowerCase().includes(lowerSearchTerm);
            return categoryMatch && brandMatch && searchMatch;
        });
    }, [flatProductData, filters, searchTerm]);
    
    const summary = useMemo(() => {
        const totalStockValue = filteredProducts.reduce((sum, p) => sum + p.stockValue, 0);
        const totalUnits = filteredProducts.reduce((sum,p) => sum + p.totalStock, 0);
        const sufficientStock = filteredProducts.filter(p => p.totalStock > p.reorderPoint).length;
        const lowStock = filteredProducts.filter(p => p.totalStock > 0 && p.totalStock <= p.reorderPoint).length;
        const outOfStock = filteredProducts.filter(p => p.totalStock <= 0).length;
        return { totalStockValue, totalUnits, sufficientStock, lowStock, outOfStock, totalVariations: filteredProducts.length };
    }, [filteredProducts]);
    
    const stockByCategory = useMemo(() => {
        const categoryMap = new Map<string, number>();
        filteredProducts.forEach(p => {
            categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + p.stockValue);
        });
        return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
    }, [filteredProducts]);

    const COLORS = [chartColors.primary, chartColors.accent, chartColors.warning, chartColors.danger, '#8884d8'];

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Stock Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Comprehensive overview of your inventory.</p>
                </div>
                 <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
                <KpiCard title="Total Variations" value={summary.totalVariations} color="border-primary" />
                <KpiCard title="Total Units" value={summary.totalUnits} color="border-indigo-500" />
                <KpiCard title="Sufficient Stock" value={summary.sufficientStock} color="border-accent" />
                <KpiCard title="Low Stock" value={summary.lowStock} color="border-warning" />
                <KpiCard title="Out of Stock" value={summary.outOfStock} color="border-danger" />
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                <Card className="xl:col-span-3 p-0 card-print-styles">
                     <div className="p-4 border-b dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
                        <div className="md:col-span-3">
                            <label className="text-sm font-medium">Search</label>
                            <input type="text" placeholder="Search by name, SKU, generic name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600" />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Category</label>
                            <select name="category" value={filters.category} onChange={handleFilterChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>
                        </div>
                         <div>
                            <label className="text-sm font-medium">Brand</label>
                            <select name="brand" value={filters.brand} onChange={handleFilterChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All</option>{manufacturers.map(m => <option key={m.id}>{m.name}</option>)}</select>
                        </div>
                    </div>
                    <div className="overflow-x-auto print:overflow-visible">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                             <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                                <tr>
                                    <th className="p-3 font-semibold uppercase text-slate-500">Product</th>
                                    <th className="p-3 font-semibold uppercase text-slate-500">SKU</th>
                                    {stores.map(store => <th key={store.id} className="p-3 font-semibold uppercase text-slate-500 text-center">{store.name}</th>)}
                                    <th className="p-3 font-semibold uppercase text-slate-500 text-center">Total</th>
                                    <th className="p-3 font-semibold uppercase text-slate-500 text-center">Status</th>
                                    <th className="p-3 font-semibold uppercase text-slate-500 text-right">Value (Cost)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(p => (
                                <tr key={p.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-3"><p className="font-medium">{p.productName}</p><p className="text-xs text-slate-500">{p.variationName}</p></td>
                                    <td className="p-3 font-mono">{p.sku}</td>
                                    {stores.map(store => <td key={store.id} className="p-3 text-center">{p.stockPerStore[store.id] || 0}</td>)}
                                    <td className="p-3 text-center font-bold text-lg">{p.totalStock}</td>
                                    <td className="p-3 text-center">
                                        <StockStatusBadge stock={p.totalStock} lowStockThreshold={settings.lowStockThreshold} reorderPoint={p.reorderPoint} />
                                    </td>
                                    <td className="p-3 text-right font-medium">{formatCurrency(p.stockValue, settings)}</td>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredProducts.length === 0 && <p className="text-center py-12 text-slate-500">No products match your filters.</p>}
                    </div>
                </Card>
                 <div className="print-chart">
                    <Card>
                        <h3 className="text-lg font-semibold mb-2">Stock Value by Category</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={stockByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => { const RADIAN = Math.PI / 180; const radius = innerRadius + (outerRadius - innerRadius) * 1.2; const x = cx + radius * Math.cos(-midAngle * RADIAN); const y = cy + radius * Math.sin(-midAngle * RADIAN); return ( <text x={x} y={y} fill={chartColors.text} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>{`${(percent * 100).toFixed(0)}%`}</text> );}}>
                                    {stockByCategory.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value: number) => formatCurrency(value, settings)} />
                                <Legend wrapperStyle={{ color: chartColors.text }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default StockReport;