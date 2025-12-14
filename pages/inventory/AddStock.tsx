import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';

const AddStock: React.FC = () => {
    const { products, stockEntries, addStockEntry, activeStore } = useContext(DataContext);
    
    const getInitialVariationKey = () => {
        if (products.length > 0 && products[0].variations.length > 0) {
            return `${products[0].id}|${products[0].variations[0].id}`;
        }
        return '';
    };

    const [selectedVariationKey, setSelectedVariationKey] = useState<string>(getInitialVariationKey());
    const [quantity, setQuantity] = useState(1);
    const [supplier, setSupplier] = useState('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [batchNumber, setBatchNumber] = useState('');
    const [costPrice, setCostPrice] = useState(0);
    const [expiryDate, setExpiryDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVariationKey || !supplier || !activeStore || !expiryDate || costPrice <= 0) {
            alert('Please fill out all required fields: product, supplier, cost, and expiry.');
            return;
        }

        const [productId, variationId] = selectedVariationKey.split('|');
        const product = products.find(p => p.id === productId);
        const variation = product?.variations.find(v => v.id === variationId);

        if (!product || !variation) {
            alert('Selected product variation not found.');
            return;
        }

        addStockEntry({
            date: new Date().toISOString(),
            productId: product.id,
            productName: product.name,
            variationId: variation.id,
            variationName: variation.name,
            storeId: activeStore.id,
            quantity: quantity,
            supplier: supplier,
            referenceNumber: referenceNumber,
            batchNumber,
            costPrice,
            expiryDate
        });

        // Reset form
        setSelectedVariationKey(getInitialVariationKey());
        setQuantity(1);
        setSupplier('');
        setReferenceNumber('');
        setBatchNumber('');
        setCostPrice(0);
        setExpiryDate('');
    };
    
    const totalStockForVariation = (v: any) => {
        if (!activeStore) return 0;
        return v.batches.reduce((sum: number, batch: any) => sum + (batch.stockByStore[activeStore.id] || 0), 0)
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Add Stock</h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">
                    Record new inventory for <span className="font-semibold text-primary">{activeStore?.name}</span>. This creates a new batch.
                </p>
            </header>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-gray-900 dark:text-gray-200 border-gray-200 dark:border-gray-600">New Stock Entry</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
                    <div className="lg:col-span-3">
                        <label htmlFor="product" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Variation</label>
                        <select
                            id="product"
                            value={selectedVariationKey}
                            onChange={(e) => setSelectedVariationKey(e.target.value)}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                            <option value="">Select a variation</option>
                            {products.map(p => (
                                <optgroup label={p.name} key={p.id}>
                                    {p.variations.map(v => (
                                        <option key={v.id} value={`${p.id}|${v.id}`}>
                                            {v.name} (Current Stock: {totalStockForVariation(v)})
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Quantity Added</label>
                        <input
                            type="number"
                            id="quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
                            min="1"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                    </div>
                     <div>
                        <label htmlFor="supplier" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Supplier</label>
                        <input
                            type="text"
                            id="supplier"
                            value={supplier}
                            onChange={(e) => setSupplier(e.target.value)}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="e.g., Pharma Distribution Inc."
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="referenceNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reference / Invoice #</label>
                        <input
                            type="text"
                            id="referenceNumber"
                            value={referenceNumber}
                            onChange={(e) => setReferenceNumber(e.target.value)}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="e.g., PO-12345"
                        />
                    </div>
                    <div>
                        <label htmlFor="batchNumber" className="block text-sm font-medium">Batch Number</label>
                        <input type="text" id="batchNumber" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div>
                        <label htmlFor="costPrice" className="block text-sm font-medium">Cost Price (Unit) <span className="text-red-500">*</span></label>
                        <input type="number" step="0.01" id="costPrice" value={costPrice || ''} onChange={e => setCostPrice(parseFloat(e.target.value))} className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required/>
                    </div>
                    <div>
                        <label htmlFor="expiryDate" className="block text-sm font-medium">Expiry Date <span className="text-red-500">*</span></label>
                        <input type="date" id="expiryDate" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600" required/>
                    </div>

                    <div className="lg:col-span-3">
                         <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary/90 transition-colors w-full sm:w-auto">
                            Add to Stock
                        </button>
                    </div>
                </form>
            </Card>

             <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 text-gray-900 dark:text-gray-200 border-gray-200 dark:border-gray-600">Stock Entry History (Current Store)</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                            <tr>
                                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Product</th>
                                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Quantity</th>
                                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Supplier</th>
                                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Reference</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {stockEntries.filter(e => e.storeId === activeStore?.id).map(entry => (
                                <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{new Date(entry.date).toLocaleString()}</td>
                                    <td className="p-4">
                                        <p className="font-medium text-gray-900 dark:text-gray-200">{entry.productName}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{entry.variationName}</p>
                                    </td>
                                    <td className="p-4 text-center font-bold text-green-600 dark:text-green-400">
                                       +{entry.quantity}
                                    </td>
                                    <td className="p-4 text-gray-700 dark:text-gray-300">{entry.supplier}</td>
                                    <td className="p-4 text-gray-700 dark:text-gray-300">{entry.referenceNumber}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {stockEntries.filter(e => e.storeId === activeStore?.id).length === 0 && (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            No stock entries have been recorded for this store yet.
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default AddStock;