import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

const StockAdjustments: React.FC = () => {
    const { products: medicines, stockAdjustments, addStockAdjustment, activeStore } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [selectedVariationKey, setSelectedVariationKey] = useState<string>('');
    const [adjustmentType, setAdjustmentType] = useState<'addition' | 'subtraction'>('subtraction');
    const [quantity, setQuantity] = useState(1);
    const [reason, setReason] = useState('');
    
    // Initialize with the first variation of the first medicine if available
    useState(() => {
        if (medicines.length > 0 && medicines[0].variations.length > 0) {
            setSelectedVariationKey(`${medicines[0].id}|${medicines[0].variations[0].id}`);
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVariationKey || !reason || !activeStore) {
            addNotification('Please select a medicine variation and provide a reason.', 'warning');
            return;
        }

        const [medicineId, variationId] = selectedVariationKey.split('|');
        const medicine = medicines.find(p => p.id === medicineId);
        const variation = medicine?.variations.find(v => v.id === variationId);

        if (!medicine || !variation) {
            addNotification('Selected medicine variation not found.', 'error');
            return;
        }

        addStockAdjustment({
            date: new Date().toISOString(),
            medicineId: medicine.id,
            medicineName: medicine.name,
            variationId: variation.id,
            variationName: variation.name,
            sku: variation.sku,
            storeId: activeStore.id,
            type: adjustmentType,
            quantity: quantity,
            reason: reason,
        });

        addNotification('Stock adjusted successfully.', 'success');

        // Reset form
        if (medicines.length > 0 && medicines[0].variations.length > 0) {
            setSelectedVariationKey(`${medicines[0].id}|${medicines[0].variations[0].id}`);
        } else {
            setSelectedVariationKey('');
        }
        setAdjustmentType('subtraction');
        setQuantity(1);
        setReason('');
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">Stock Adjustments</h1>
                <p className="mt-1 text-text-secondary">
                    Manually adjust stock levels for <span className="font-semibold text-primary">{activeStore?.name}</span>.
                </p>
            </header>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">New Adjustment</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label htmlFor="medicine" className="block text-sm font-medium">Medicine Variation</label>
                        <select
                            id="medicine"
                            value={selectedVariationKey}
                            onChange={(e) => setSelectedVariationKey(e.target.value)}
                            className="form-select"
                        >
                            <option value="">Select a variation</option>
                            {medicines.map(p => (
                                <optgroup label={p.name} key={p.id}>
                                    {p.variations.map(v => (
                                        <option key={v.id} value={`${p.id}|${v.id}`}>
                                            {v.name} (Stock: {activeStore ? v.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0) : 0})
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Type</label>
                        <div className="mt-2 flex space-x-4">
                           <label className="flex items-center"><input type="radio" value="subtraction" checked={adjustmentType === 'subtraction'} onChange={() => setAdjustmentType('subtraction')} className="form-radio text-primary" /> <span className="ml-2">Subtraction</span></label>
                           <label className="flex items-center"><input type="radio" value="addition" checked={adjustmentType === 'addition'} onChange={() => setAdjustmentType('addition')} className="form-radio text-primary" /> <span className="ml-2">Addition</span></label>
                        </div>
                    </div>
                     <div>
                        <label htmlFor="quantity" className="block text-sm font-medium">Quantity</label>
                        <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value)))} min="1" className="form-input" />
                    </div>
                    <div className="md:col-span-3">
                        <label htmlFor="reason" className="block text-sm font-medium">Reason</label>
                        <input type="text" id="reason" value={reason} onChange={e => setReason(e.target.value)} className="form-input" placeholder="e.g., Damaged items, Stock count correction" required/>
                    </div>
                    <div>
                         <button type="submit" className="btn btn-primary w-full">
                            Apply Adjustment
                        </button>
                    </div>
                </form>
            </Card>

            <Card className="p-0">
                <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-semibold">Adjustment History</h2>
                </div>
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th className="text-center">Quantity</th>
                                <th>Reason</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stockAdjustments.filter(e => e.storeId === activeStore?.id).map(adj => (
                                <tr key={adj.id}>
                                    <td className="text-sm text-text-secondary">{new Date(adj.date).toLocaleString()}</td>
                                    <td>
                                        <p className="font-medium">{adj.medicineName}</p>
                                        <p className="text-sm text-text-secondary">{adj.variationName}</p>
                                    </td>
                                    <td className="font-mono">{adj.sku}</td>
                                    <td>
                                        <span className={`capitalize px-2 py-1 text-xs font-semibold rounded-full ${adj.type === 'addition' ? 'bg-accent/10 text-accent' : 'bg-danger/10 text-danger'}`}>
                                            {adj.type}
                                        </span>
                                    </td>
                                    <td className="text-center font-bold text-lg">{adj.quantity}</td>
                                    <td>{adj.reason}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {stockAdjustments.filter(e => e.storeId === activeStore?.id).length === 0 && (
                        <div className="text-center py-8 text-text-secondary">
                            No adjustments recorded for this store yet.
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default StockAdjustments;