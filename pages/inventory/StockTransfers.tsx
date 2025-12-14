import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { StockTransfer } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';

const StockTransfers: React.FC = () => {
    const { products: medicines, stores, stockTransfers, addStockTransfer, updateStockTransferStatus, activeStore } = useContext(DataContext);
    const { addNotification } = useNotification();
    
    const [selectedVariationKey, setSelectedVariationKey] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [fromLocation, setFromLocation] = useState<string>(activeStore?.id || stores[0]?.id || '');
    const [toLocation, setToLocation] = useState<string>(stores.find(s => s.id !== (activeStore?.id || stores[0]?.id))?.id || '');
    
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [transferToUpdate, setTransferToUpdate] = useState<{ transferId: string; newStatus: StockTransfer['status'] } | null>(null);
    
    // Initialize with the first variation of the first medicine if available
    useState(() => {
        if (medicines.length > 0 && medicines[0].variations.length > 0) {
            setSelectedVariationKey(`${medicines[0].id}|${medicines[0].variations[0].id}`);
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVariationKey || !fromLocation || !toLocation || fromLocation === toLocation) {
            addNotification('Please ensure you have selected a medicine variation and two different locations.', 'warning');
            return;
        }

        const [medicineId, variationId] = selectedVariationKey.split('|');
        const medicine = medicines.find(p => p.id === medicineId);
        const variation = medicine?.variations.find(v => v.id === variationId);
        const fromStore = stores.find(s => s.id === fromLocation);
        const toStore = stores.find(s => s.id === toLocation);
        
        if (!medicine || !variation || !fromStore || !toStore) return;

        addStockTransfer({
            date: new Date().toISOString(),
            medicineId: medicine.id,
            medicineName: medicine.name,
            variationId: variation.id,
            variationName: variation.name,
            quantity: quantity,
            fromLocationId: fromStore.id,
            fromLocation: fromStore.name,
            toLocationId: toStore.id,
            toLocation: toStore.name,
            status: 'pending',
        });
        
        addNotification('Stock transfer initiated successfully.', 'success');
        
        // Reset form
        if (medicines.length > 0 && medicines[0].variations.length > 0) {
            setSelectedVariationKey(`${medicines[0].id}|${medicines[0].variations[0].id}`);
        } else {
            setSelectedVariationKey('');
        }
        setQuantity(1);
    };

    const handleStatusChange = (transferId: string, newStatus: StockTransfer['status']) => {
        const transfer = stockTransfers.find(t => t.id === transferId);
        if (!transfer || transfer.status === 'completed') return;

        if (newStatus === 'completed') {
            setTransferToUpdate({ transferId, newStatus });
            setIsConfirmOpen(true);
        } else {
            updateStockTransferStatus(transferId, newStatus);
        }
    };
    
    const handleConfirmStatusChange = () => {
        if (transferToUpdate) {
            updateStockTransferStatus(transferToUpdate.transferId, transferToUpdate.newStatus);
        }
        setIsConfirmOpen(false);
        setTransferToUpdate(null);
    };


    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">Stock Transfers</h1>
                <p className="mt-1 text-text-secondary">
                    Move stock between different locations or warehouses.
                </p>
            </header>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">New Transfer</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label htmlFor="transfer-medicine" className="block text-sm font-medium">Medicine Variation</label>
                        <select id="transfer-medicine" value={selectedVariationKey} onChange={e => setSelectedVariationKey(e.target.value)} className="form-select">
                             <option value="">Select a variation</option>
                            {medicines.map(p => (
                                <optgroup label={p.name} key={p.id}>
                                    {p.variations.map(v => (
                                        <option key={v.id} value={`${p.id}|${v.id}`}>
                                            {v.name} (Stock: {v.batches.reduce((total, batch) => total + (batch.stockByStore[fromLocation] || 0), 0)})
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="transfer-quantity" className="block text-sm font-medium">Quantity</label>
                        <input type="number" id="transfer-quantity" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value)))} min="1" className="form-input" />
                    </div>
                    <div />
                     <div>
                        <label htmlFor="fromLocation" className="block text-sm font-medium">From</label>
                        <select id="fromLocation" value={fromLocation} onChange={e => setFromLocation(e.target.value)} className="form-select">
                            {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="toLocation" className="block text-sm font-medium">To</label>
                        <select id="toLocation" value={toLocation} onChange={e => setToLocation(e.target.value)} className="form-select">
                            {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="btn btn-primary">
                        Initiate Transfer
                    </button>
                </form>
            </Card>

            <Card className="p-0">
                <div className="p-6 border-b border-border"><h2 className="text-xl font-semibold">Transfer History</h2></div>
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Medicine</th>
                                <th className="text-center">Qty</th>
                                <th>From</th>
                                <th>To</th>
                                <th className="text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                             {stockTransfers.map(t => (
                                <tr key={t.id}>
                                    <td className="text-sm text-text-secondary">{new Date(t.date).toLocaleString()}</td>
                                    <td>
                                        <p className="font-medium">{t.medicineName}</p>
                                        <p className="text-sm text-text-secondary">{t.variationName}</p>
                                    </td>
                                    <td className="text-center font-medium">{t.quantity}</td>
                                    <td>{t.fromLocation}</td>
                                    <td>{t.toLocation}</td>
                                    <td className="text-center">
                                         {t.status === 'completed' ? (
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-accent/10 text-accent`}>
                                                Completed
                                            </span>
                                        ) : (
                                            <select 
                                                value={t.status} 
                                                onChange={(e) => handleStatusChange(t.id, e.target.value as StockTransfer['status'])}
                                                className="form-select !mt-0 !py-1"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="in_transit">In Transit</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {stockTransfers.length === 0 && (
                        <div className="text-center py-8 text-text-secondary">
                            No stock transfers have been recorded yet.
                        </div>
                    )}
                </div>
            </Card>
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmStatusChange}
                title="Confirm Transfer Completion"
                message={
                  <p>
                    Are you sure you want to mark this transfer as completed? This action will permanently move the stock and cannot be undone.
                  </p>
                }
                confirmButtonText="Mark as Completed"
                confirmButtonClassName="btn-primary"
              />
        </div>
    );
};

export default StockTransfers;