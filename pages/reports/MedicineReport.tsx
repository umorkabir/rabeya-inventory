
import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';
import { Product } from '../../types';

const MedicineReport: React.FC = () => {
    const { products, categories, manufacturers } = useContext(DataContext);
    const { settings } = useSettings();
    const [filters, setFilters] = useState({ category: '', brand: '' });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const medicineData = useMemo(() => {
        return products.map(p => {
            const stock = (p.variations || []).reduce((vSum: number, v) => {
                const batchStock = (v.batches || []).reduce((bSum: number, b) => {
                    // Explicitly cast stockByStore values to numbers array
                    const storeStocks = Object.values(b.stockByStore || {}) as number[];
                    const totalStoreStock = storeStocks.reduce((sSum: number, c: number) => sSum + (c || 0), 0);
                    return bSum + totalStoreStock;
                }, 0);
                return vSum + batchStock;
            }, 0);

            const value = (p.variations || []).reduce((vSum: number, v) => {
                const batchValue = (v.batches || []).reduce((bSum: number, b) => {
                    const storeStocks = Object.values(b.stockByStore || {}) as number[];
                    const totalStoreStock = storeStocks.reduce((sSum: number, c: number) => sSum + (c || 0), 0);
                    return bSum + (totalStoreStock * (b.costPrice || 0));
                }, 0);
                return vSum + batchValue;
            }, 0);

            return { ...p, stock, value };
        }).filter(p => {
            const categoryMatch = !filters.category || p.category === filters.category;
            const brandMatch = !filters.brand || p.brand === filters.brand;
            return categoryMatch && brandMatch;
        });
    }, [products, filters]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Medicine Report</h1>
                    <p className="mt-1 text-slate-600">Detailed overview of all medicines in inventory.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="no-print bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors flex items-center space-x-2">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>
            <Card className="p-0 card-print-styles">
                 <div className="p-4 border-b dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
                    <h2 className="text-xl font-semibold md:col-span-3">Filters</h2>
                    <div><label className="text-sm">Category</label><select name="category" value={filters.category} onChange={handleFilterChange} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All</option>{categories.map(c=><option key={c.id}>{c.name}</option>)}</select></div>
                    <div><label className="text-sm">Brand</label><select name="brand" value={filters.brand} onChange={handleFilterChange} className="mt-1 w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600"><option value="">All</option>{manufacturers.map(m=><option key={m.id}>{m.name}</option>)}</select></div>
                </div>
                <div className="overflow-x-auto print:overflow-visible"><table className="w-full text-left text-sm">
                    <thead><tr className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                        <th className="p-3 font-semibold uppercase text-slate-500">Product Name</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Generic Name</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Strength</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Category</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Brand</th>
                        <th className="p-3 font-semibold uppercase text-slate-500">Shelf Location</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-center">Stock</th>
                        <th className="p-3 font-semibold uppercase text-slate-500 text-right">Stock Value</th>
                    </tr></thead>
                    <tbody>{medicineData.map(p => (
                        <tr key={p.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50">
                            <td className="p-3 font-medium">{p.name}</td>
                            <td className="p-3">{p.genericName}</td><td className="p-3">{p.strength}</td>
                            <td className="p-3">{p.category}</td>
                            <td className="p-3">{p.brand}</td>
                            <td className="p-3">{p.shelfLocation}</td>
                            <td className="p-3 text-center font-bold text-lg">{p.stock}</td>
                            <td className="p-3 text-right font-medium">{formatCurrency(p.value, settings)}</td>
                        </tr>
                    ))}</tbody>
                </table></div>
            </Card>
        </div>
    );
};

export default MedicineReport;
