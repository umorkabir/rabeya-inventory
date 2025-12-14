import React, { useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import StockStatusBadge from '../../components/common/StockStatusBadge';
import Icon from '../../components/Icon';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

const LowStockReport: React.FC = () => {
    const { products, suppliers, activeStore } = useContext(DataContext);
    const { settings } = useSettings();

    const lowStockItems = useMemo(() => {
        if (!activeStore) return [];
        return products.flatMap(p => 
            p.variations.map(v => {
                const stock = v.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0);
                const reorderQty = Math.max(0, v.reorderPoint - stock);
                return { 
                    product: p, 
                    variation: v, 
                    stock,
                    reorderQty,
                    reorderCost: reorderQty * v.costPrice,
                };
            })
        ).filter(item => item.stock > 0 && item.stock <= item.variation.reorderPoint)
         .sort((a,b) => a.stock - b.stock);
    }, [products, activeStore]);
    
    const summary = useMemo(() => {
        const estimatedCost = lowStockItems.reduce((sum, item) => sum + item.reorderCost, 0);
        return {
            itemsToReorder: lowStockItems.length,
            estimatedCost,
        }
    }, [lowStockItems]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Low Stock Report</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Identify items that need reordering for store: <span className="font-semibold text-primary">{activeStore?.name}</span>.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <KpiCard title="Items to Reorder" value={summary.itemsToReorder} color="border-yellow-500" />
                <KpiCard title="Estimated Reorder Cost" value={formatCurrency(summary.estimatedCost, settings)} color="border-blue-500" />
            </div>

            <Card className="p-0 card-print-styles">
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Product</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">SKU</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Supplier/Brand</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Current Stock</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Reorder Point</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Reorder Qty</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Est. Cost</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center no-print">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lowStockItems.map(({product, variation, stock, reorderQty, reorderCost}) => (
                                <tr key={variation.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-3"><p>{product.name}</p><p className="text-xs text-slate-500">{variation.name}</p></td>
                                    <td className="p-3 font-mono">{variation.sku}</td>
                                    <td className="p-3">{product.brand}</td>
                                    <td className="p-3 text-center font-bold text-lg text-yellow-600">{stock}</td>
                                    <td className="p-3 text-center text-slate-600 dark:text-slate-400">{variation.reorderPoint}</td>
                                    <td className="p-3 text-center font-semibold">{reorderQty}</td>
                                    <td className="p-3 text-right">{formatCurrency(reorderCost, settings)}</td>
                                    <td className="p-3 text-center no-print"><button className="text-sm font-medium text-primary hover:underline">Create PO</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {lowStockItems.length === 0 && <p className="text-center py-12 text-slate-500">No items are currently low on stock.</p>}
                </div>
            </Card>
        </div>
    );
};

export default LowStockReport;