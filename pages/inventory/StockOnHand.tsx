import React, { useContext, useMemo, useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

const calculateDaysToExpire = (expiryDate: string): { days: number; isExpired: boolean } => {
  if (!expiryDate) return { days: Infinity, isExpired: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today's date
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return {
    days: diffDays,
    isExpired: diffDays < 0,
  };
};

interface FlatBatch {
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    sku: string;
    batchId: string;
    batchNumber?: string;
    expiryDate: string;
    daysToExpire: number;
    isExpired: boolean;
    stock: number;
    costPrice: number;
    stockValue: number;
}

const StockOnHand: React.FC = () => {
    const { products: medicines, activeStore } = useContext(DataContext);
    const { settings } = useSettings();
    const [searchTerm, setSearchTerm] = useState('');

    const flattenedData = useMemo((): FlatBatch[] => {
        if (!activeStore) return [];
        return medicines.flatMap(p =>
            p.variations.flatMap(v =>
                v.batches.map(b => {
                    const stock = b.stockByStore[activeStore.id] || 0;
                    const { days, isExpired } = calculateDaysToExpire(b.expiryDate);
                    return {
                        medicineId: p.id,
                        medicineName: p.name,
                        variationId: v.id,
                        variationName: v.name,
                        sku: v.sku,
                        batchId: b.id,
                        batchNumber: b.batchNumber,
                        expiryDate: b.expiryDate,
                        daysToExpire: days,
                        isExpired: isExpired,
                        stock: stock,
                        costPrice: b.costPrice,
                        stockValue: stock * b.costPrice,
                    };
                })
            )
        ).filter(item => item.stock > 0);
    }, [medicines, activeStore]);

    const filteredData = useMemo(() => {
        if (!searchTerm) return flattenedData;
        const lowerSearchTerm = searchTerm.toLowerCase();
        return flattenedData.filter(item =>
            item.medicineName.toLowerCase().includes(lowerSearchTerm) ||
            item.variationName.toLowerCase().includes(lowerSearchTerm) ||
            item.sku.toLowerCase().includes(lowerSearchTerm) ||
            (item.batchNumber && item.batchNumber.toLowerCase().includes(lowerSearchTerm))
        );
    }, [flattenedData, searchTerm]);

    const summary = useMemo(() => {
        const totalStockValue = filteredData.reduce((sum, item) => sum + item.stockValue, 0);
        const totalUnits = filteredData.reduce((sum, item) => sum + item.stock, 0);
        return { totalStockValue, totalUnits, totalBatches: filteredData.length };
    }, [filteredData]);

    const getRowClass = (item: FlatBatch) => {
        if (item.isExpired) return 'bg-danger/10';
        if (item.daysToExpire <= 30) return 'bg-warning/10';
        return '';
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Stock On Hand</h1>
                    <p className="mt-1 text-text-secondary">Current inventory for <span className="font-semibold text-primary">{activeStore?.name}</span>.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <input
                        type="text"
                        placeholder="Search by name, SKU, batch..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-input w-full md:w-64"
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Card><p className="text-sm text-text-secondary">Total Units</p><p className="text-2xl font-bold">{summary.totalUnits}</p></Card>
                <Card><p className="text-sm text-text-secondary">Total Batches</p><p className="text-2xl font-bold">{summary.totalBatches}</p></Card>
                <Card><p className="text-sm text-text-secondary">Total Stock Value</p><p className="text-2xl font-bold">{formatCurrency(summary.totalStockValue, settings)}</p></Card>
            </div>

             <Card className="p-0">
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Batch #</th>
                                <th>Expiry</th>
                                <th className="text-center">Stock</th>
                                <th className="text-right">Cost Price</th>
                                <th className="text-right">Stock Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map(item => (
                                <tr key={item.batchId} className={getRowClass(item)}>
                                    <td>
                                        <p className="font-medium">{item.medicineName}</p>
                                        <p className="text-xs text-text-secondary">{item.variationName}</p>
                                    </td>
                                    <td className="font-mono">{item.batchNumber || '-'}</td>
                                    <td>{new Date(item.expiryDate).toLocaleDateString()}</td>
                                    <td className="text-center font-bold text-lg">{item.stock}</td>
                                    <td className="text-right">{formatCurrency(item.costPrice, settings)}</td>
                                    <td className="text-right font-medium">{formatCurrency(item.stockValue, settings)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default StockOnHand;
