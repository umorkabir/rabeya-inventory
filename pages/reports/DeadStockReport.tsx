import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const DeadStockReport: React.FC = () => {
    const { products, sales } = useContext(DataContext);
    const { settings } = useSettings();
    const [deadSinceDays, setDeadSinceDays] = useState(180);

    const deadStockData = useMemo(() => {
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() - deadSinceDays);

        const allSalesByVariation = new Map<string, Date>();
        sales.forEach(sale => {
            sale.products.forEach(p => {
                const saleDate = new Date(sale.date);
                const existingDate = allSalesByVariation.get(p.variationId);
                if (!existingDate || saleDate > existingDate) {
                    allSalesByVariation.set(p.variationId, saleDate);
                }
            });
        });

        const deadItems = products.flatMap(p => 
            p.variations.map(v => {
                const totalStock = v.batches.reduce((sum, b) => sum + Object.values(b.stockByStore || {}).reduce((s: number, c: unknown) => s + Number(c), 0), 0);
                if (totalStock === 0) return null;

                const lastSaleDate = allSalesByVariation.get(v.id);
                
                // If it has been sold within the threshold, it's not dead stock
                if (lastSaleDate && lastSaleDate >= thresholdDate) return null;

                const daysSinceSale = lastSaleDate 
                    ? Math.floor((new Date().getTime() - lastSaleDate.getTime()) / (1000 * 3600 * 24))
                    : Infinity;

                const stockValue = totalStock * v.costPrice;

                return {
                    id: v.id,
                    productName: `${p.name} (${v.name})`,
                    brand: p.brand,
                    sku: v.sku,
                    stock: totalStock,
                    stockValue: stockValue,
                    lastSaleDate: lastSaleDate ? lastSaleDate.toLocaleDateString() : 'Never Sold',
                    daysSinceSale
                };
            })
        ).filter((item): item is NonNullable<typeof item> => item !== null)
         .sort((a,b) => b.daysSinceSale - a.daysSinceSale);
        
        return deadItems;

    }, [products, sales, deadSinceDays]);

    const summary = useMemo(() => {
        const totalValue = deadStockData.reduce((sum, item) => sum + item.stockValue, 0);
        return {
            itemCount: deadStockData.length,
            totalValue,
        };
    }, [deadStockData]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Dead Stock Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Products that haven't been sold for a selected period.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <KpiCard title="Dead Stock Items" value={summary.itemCount} color="border-red-500" />
                <KpiCard title="Value of Dead Stock" value={formatCurrency(summary.totalValue, settings)} color="border-yellow-500" />
            </div>

            <Card className="p-0 card-print-styles">
                 <div className="p-4 border-b dark:border-slate-700 flex items-center gap-4 no-print">
                    <label htmlFor="deadSince" className="font-medium">Show items not sold in the last:</label>
                    <select 
                        id="deadSince" 
                        value={deadSinceDays} 
                        onChange={e => setDeadSinceDays(Number(e.target.value))}
                        className="p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"
                    >
                        <option value="30">30 days</option>
                        <option value="90">90 days</option>
                        <option value="180">180 days</option>
                        <option value="365">1 year</option>
                    </select>
                </div>
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Product</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Brand</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">SKU</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Current Stock</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Stock Value (Cost)</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Last Sale Date</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Days Since Last Sale</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deadStockData.map(item => (
                                <tr key={item.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-3 font-medium">{item.productName}</td>
                                    <td className="p-3">{item.brand}</td>
                                    <td className="p-3 font-mono">{item.sku}</td>
                                    <td className="p-3 text-center font-bold text-lg">{item.stock}</td>
                                    <td className="p-3 text-right font-medium">{formatCurrency(item.stockValue, settings)}</td>
                                    <td className="p-3">{item.lastSaleDate}</td>
                                    <td className="p-3 text-center font-semibold text-red-600">{item.daysSinceSale === Infinity ? 'N/A' : item.daysSinceSale}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {deadStockData.length === 0 && <p className="text-center py-12 text-slate-500">No dead stock found for the selected period.</p>}
                </div>
            </Card>
        </div>
    );
};

export default DeadStockReport;