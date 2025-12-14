import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const calculateDaysToExpire = (expiryDate: string): { days: number; isExpired: boolean } => {
  if (!expiryDate) return { days: Infinity, isExpired: false };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return { days: Math.ceil(diffTime / (1000 * 60 * 60 * 24)), isExpired: diffTime < 0 };
};

const BatchReport: React.FC = () => {
    const { products, purchases } = useContext(DataContext);
    const { settings } = useSettings();
    const [productId, setProductId] = useState('');

    const flattenedBatches = useMemo(() => {
        const purchaseMap = new Map<string, {supplierName: string, purchaseDate: string}>();
        purchases.forEach(p => {
            p.products.forEach(item => {
                if(item.batchNumber) purchaseMap.set(item.batchNumber, {supplierName: p.supplierName, purchaseDate: p.purchaseDate});
            });
        });

        return products.flatMap(p => p.variations.flatMap(v => v.batches.map(b => {
            const { days, isExpired } = calculateDaysToExpire(b.expiryDate);
            const totalStock = Object.values(b.stockByStore || {}).reduce((s: number, c: unknown) => s + Number(c), 0);
            const purchaseInfo = b.batchNumber ? purchaseMap.get(b.batchNumber) : null;
            return {
                id: b.id, productName: `${p.name} (${v.name})`, batchNumber: b.batchNumber,
                expiryDate: b.expiryDate, stock: totalStock, costPrice: b.costPrice,
                daysToExpire: days, isExpired: isExpired, ...purchaseInfo
            };
        }))).filter(b => b.stock > 0);
    }, [products, purchases]);

    const filteredBatches = useMemo(() => {
        let items = flattenedBatches;
        if (productId) items = items.filter(b => b.productName.includes(products.find(p=>p.id===productId)?.name || ''));
        return items.sort((a,b) => a.daysToExpire - b.daysToExpire);
    }, [flattenedBatches, productId, products]);
    
    const getRowClass = (isExpired: boolean, days: number) => {
        if (isExpired) return 'bg-danger-50 dark:bg-danger-900/30';
        if (days <= 30) return 'bg-warning-50 dark:bg-warning-900/30';
        return 'hover:bg-slate-50/50';
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Batch (Lot) Report</h1>
                    <p className="mt-1 text-slate-600">Track products by batch, including expiry and purchase details.</p>
                </div>
                 <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>
            <Card className="p-0 card-print-styles">
                <div className="p-4 border-b dark:border-slate-700 no-print">
                    <label>Filter by Product</label>
                    <select value={productId} onChange={e => setProductId(e.target.value)} className="mt-1 w-full md:w-1/3 p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All Products</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
                </div>
                <div className="overflow-x-auto print:overflow-visible"><table className="w-full text-left text-sm">
                    <thead><tr className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                        <th className="p-3 font-semibold uppercase text-slate-500">Product</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Batch #</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Supplier</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Purchase Date</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Expiry Date</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Days to Expiry</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-center">Stock</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Cost Value</th>
                    </tr></thead>
                    <tbody>{filteredBatches.map(b => (
                        <tr key={b.id} className={getRowClass(b.isExpired, b.daysToExpire)}>
                            <td className="p-3">{b.productName}</td>
                            <td className="p-3 font-mono">{b.batchNumber}</td>
                            <td className="p-3">{b.supplierName || 'N/A'}</td>
                            <td className="p-3">{b.purchaseDate ? new Date(b.purchaseDate).toLocaleDateString() : 'N/A'}</td>
                            <td className="p-3">{new Date(b.expiryDate).toLocaleDateString()}</td>
                            <td className={`p-3 font-medium ${b.isExpired ? 'text-danger-600' : ''}`}>{b.isExpired ? 'Expired' : b.daysToExpire}</td>
                            <td className="p-3 text-center font-bold">{b.stock}</td>
                            <td className="p-3 text-right font-medium">{formatCurrency(b.stock * b.costPrice, settings)}</td>
                        </tr>
                    ))}</tbody>
                </table></div>
            </Card>
        </div>
    );
};

export default BatchReport;