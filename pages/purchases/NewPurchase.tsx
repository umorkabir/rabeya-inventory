import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, PurchaseProduct } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../../components/Icon';
import InvoiceScannerModal from '../../components/purchases/InvoiceScannerModal';

interface NewPurchaseProps {
  setCurrentPage: (page: Page) => void;
}

type PurchaseItem = Omit<PurchaseProduct, 'medicineName' | 'variationName'> & { key: number };

const NewPurchase: React.FC<NewPurchaseProps> = ({ setCurrentPage }) => {
    const { suppliers, stores, products, activeStore, addPurchase, customFieldDefinitions } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    
    const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
    const [storeId, setStoreId] = useState(activeStore?.id || stores[0]?.id || '');
    const [invoiceId, setInvoiceId] = useState('');
    const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
    const [paidAmount, setPaidAmount] = useState<number | ''>('');
    const [customFields, setCustomFields] = useState<Record<string, any>>({});
    const [items, setItems] = useState<PurchaseItem[]>([
        { key: Date.now(), medicineId: '', variationId: '', quantity: 1, unitCost: 0, batchNumber: '', expiryDate: '' }
    ]);

    const purchaseCustomFields = useMemo(() => {
        return customFieldDefinitions.filter(field => field.entity === 'Purchase');
    }, [customFieldDefinitions]);

    const allVariations = useMemo(() => {
        return products.flatMap(p => 
            p.variations.map(v => ({
                id: v.id,
                name: `${p.name} (${v.name})`,
                medicineId: p.id,
            }))
        );
    }, [products]);
    
    const totalCost = useMemo(() => {
        return items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
    }, [items]);

    const handleItemChange = (key: number, field: keyof PurchaseItem, value: string | number) => {
        setItems(prev => prev.map(item => {
            if (item.key === key) {
                if (field === 'variationId') {
                    const variation = allVariations.find(v => v.id === value);
                    return { ...item, variationId: value as string, medicineId: variation?.medicineId || '' };
                }
                return { ...item, [field]: value };
            }
            return item;
        }));
    };
    
    const handleCustomFieldChange = (name: string, value: any) => {
        setCustomFields(prev => ({...prev, [name]: value}));
    };

    const addItem = () => {
        setItems(prev => [...prev, { key: Date.now(), medicineId: '', variationId: '', quantity: 1, unitCost: 0, batchNumber: '', expiryDate: '' }]);
    };
    
    const removeItem = (key: number) => {
        if (items.length > 1) {
            setItems(prev => prev.filter(item => item.key !== key));
        }
    };

    const handleScanSuccess = (scannedItems: any[]) => {
        const newItems: PurchaseItem[] = scannedItems.map((scannedItem, index) => {
            const productName = (scannedItem.productName || '').toLowerCase();
            const foundVariation = allVariations.find(v => v.name.toLowerCase().includes(productName));
            
            return {
                key: Date.now() + index,
                medicineId: foundVariation?.medicineId || '',
                variationId: foundVariation?.id || '',
                quantity: scannedItem.quantity || 1,
                unitCost: scannedItem.unitPrice || 0,
                batchNumber: '',
                expiryDate: ''
            };
        });
        
        if (newItems.length > 0) {
            setItems(newItems);
            addNotification(`${newItems.length} items extracted from invoice. Please review and complete the details.`, 'success');
        } else {
            addNotification('Could not extract any items from the invoice.', 'warning');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const supplier = suppliers.find(s => s.id === supplierId);
        if (!supplier || items.some(i => !i.variationId || !i.expiryDate)) {
            addNotification('Please fill all required fields, including supplier, and ensure all items have a product and expiry date.', 'error');
            return;
        }

        const purchaseProducts: PurchaseProduct[] = items.map(item => {
            const variation = allVariations.find(v => v.id === item.variationId);
            return {
                medicineId: item.medicineId,
                medicineName: variation?.name.split(' (')[0] || '',
                variationId: item.variationId,
                variationName: variation?.name.split(' (')[1].replace(')','') || '',
                quantity: Number(item.quantity),
                unitCost: Number(item.unitCost),
                batchNumber: item.batchNumber,
                expiryDate: item.expiryDate,
            };
        });

        addPurchase({
            purchaseDate,
            supplierId,
            supplierName: supplier.company,
            storeId,
            products: purchaseProducts,
            totalCost,
            paidAmount: Number(paidAmount) || 0,
            customFields,
        });
        
        addNotification('Purchase recorded successfully and stock updated.', 'success');
        setCurrentPage('purchases_all');
    };

    const inputStyles = "block w-full px-2 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

    return (
      <>
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">New Purchase</h1>
                <p className="mt-1 text-slate-600">Record a new purchase and update your inventory.</p>
            </header>
            
            <form onSubmit={handleSubmit}>
                <Card>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-sm font-medium">Supplier *</label>
                            <select value={supplierId} onChange={e => setSupplierId(e.target.value)} className={inputStyles}>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.company}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="text-sm font-medium">Store *</label>
                            <select value={storeId} onChange={e => setStoreId(e.target.value)} className={inputStyles}>
                                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Purchase Date</label>
                            <input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} className={inputStyles} />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Invoice ID</label>
                            <input type="text" value={invoiceId} onChange={e => setInvoiceId(e.target.value)} className={inputStyles} />
                        </div>
                    </div>
                     {purchaseCustomFields.length > 0 && (
                        <div className="pt-4 mt-4 border-t dark:border-slate-700">
                            <h3 className="text-lg font-medium mb-4">Additional Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {purchaseCustomFields.map(field => (
                                    <div key={field.id}>
                                        <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                            {field.label} {field.isRequired && <span className="text-danger-500">*</span>}
                                        </label>
                                        {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                        {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                        {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                        {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Card>
                
                <Card className="mt-6 p-0">
                    <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Purchase Items</h2>
                        <button type="button" onClick={() => setIsScannerOpen(true)} className="flex items-center gap-2 bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 font-semibold py-1.5 px-3 rounded-lg text-sm hover:bg-indigo-200 dark:hover:bg-indigo-500/40">
                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg></Icon>
                            Scan Invoice with AI
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead><tr className="bg-slate-50 dark:bg-slate-800/50">
                                <th className="p-2 text-sm font-semibold w-2/5">Product *</th>
                                <th className="p-2 text-sm font-semibold">Qty *</th>
                                <th className="p-2 text-sm font-semibold">Unit Cost *</th>
                                <th className="p-2 text-sm font-semibold">Batch #</th>
                                <th className="p-2 text-sm font-semibold">Expiry *</th>
                                <th className="p-2 text-sm font-semibold">Total</th>
                                <th className="p-2"></th>
                            </tr></thead>
                            <tbody>
                                {items.map(item => (
                                    <tr key={item.key} className="border-t dark:border-slate-700">
                                        <td className="p-2"><select value={item.variationId} onChange={e => handleItemChange(item.key, 'variationId', e.target.value)} className={inputStyles}>
                                            <option value="">Select product</option>
                                            {allVariations.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                        </select></td>
                                        <td className="p-2"><input type="number" value={item.quantity} onChange={e => handleItemChange(item.key, 'quantity', Number(e.target.value))} className={`${inputStyles} w-20`} /></td>
                                        <td className="p-2"><input type="number" step="0.01" value={item.unitCost} onChange={e => handleItemChange(item.key, 'unitCost', Number(e.target.value))} className={`${inputStyles} w-24`} /></td>
                                        <td className="p-2"><input type="text" value={item.batchNumber} onChange={e => handleItemChange(item.key, 'batchNumber', e.target.value)} className={`${inputStyles} w-32`} /></td>
                                        <td className="p-2"><input type="date" value={item.expiryDate} onChange={e => handleItemChange(item.key, 'expiryDate', e.target.value)} className={`${inputStyles} w-36`} /></td>
                                        <td className="p-2 font-medium text-sm text-right">{ (item.quantity * item.unitCost).toFixed(2) }</td>
                                        <td className="p-2"><button type="button" onClick={() => removeItem(item.key)} className="text-danger-500 p-1">&times;</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t dark:border-slate-700"><button type="button" onClick={addItem} className="text-sm font-medium text-primary hover:underline">+ Add Item</button></div>
                </Card>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div className="md:col-span-2"></div>
                    <Card>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between"><span>Subtotal:</span> <span>{totalCost.toFixed(2)}</span></div>
                            <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2 dark:border-slate-600"><span>Total Cost:</span> <span>{totalCost.toFixed(2)}</span></div>
                            <div className="pt-2"><label className="text-sm font-medium">Amount Paid</label><input type="number" step="0.01" value={paidAmount} onChange={e => setPaidAmount(Number(e.target.value))} className={inputStyles} /></div>
                        </div>
                    </Card>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={() => setCurrentPage('dashboard')} className="bg-slate-200 dark:bg-slate-600 font-bold py-2 px-4 rounded-lg">Cancel</button>
                    <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg">Save Purchase</button>
                </div>
            </form>
        </div>
        <InvoiceScannerModal 
            isOpen={isScannerOpen}
            onClose={() => setIsScannerOpen(false)}
            onScanSuccess={handleScanSuccess}
        />
      </>
    );
};

export default NewPurchase;
