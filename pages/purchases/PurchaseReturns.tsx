import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Purchase } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { useNotification } from '../../context/NotificationContext';

type ItemsToReturnState = {
  [variationId: string]: {
    checked: boolean;
    quantity: number;
    maxQuantity: number;
    unitCost: number;
    medicineName: string;
    variationName: string;
    medicineId: string;
  }
}

const PurchaseReturns: React.FC = () => {
  const { purchases, addPurchaseReturn, purchaseReturns } = useContext(DataContext);
  const { settings } = useSettings();
  const { addNotification } = useNotification();
  const [invoiceIdSearch, setInvoiceIdSearch] = useState('');
  const [foundPurchase, setFoundPurchase] = useState<Purchase | null>(null);
  const [itemsToReturn, setItemsToReturn] = useState<ItemsToReturnState>({});
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFoundPurchase(null);
    setItemsToReturn({});
    const purchase = purchases.find(p => p.invoiceId.toLowerCase() === invoiceIdSearch.toLowerCase());
    if (purchase) {
      setFoundPurchase(purchase);
      const initialItemsState: ItemsToReturnState = {};
      purchase.products.forEach(p => {
        initialItemsState[p.variationId] = {
          checked: false,
          quantity: 1,
          maxQuantity: p.quantity,
          unitCost: p.unitCost,
          medicineName: p.medicineName,
          variationName: p.variationName,
          medicineId: p.medicineId,
        };
      });
      setItemsToReturn(initialItemsState);
    } else {
      setError('Purchase Invoice ID not found.');
    }
  };

  const handleItemChange = (variationId: string, field: 'checked' | 'quantity', value: boolean | number) => {
    setItemsToReturn(prev => {
        const currentItem = prev[variationId];
        if (!currentItem) return prev;

        let finalValue = value;
        if (field === 'quantity' && typeof value === 'number') {
            finalValue = Math.max(1, Math.min(value, currentItem.maxQuantity));
        }

        return {
            ...prev,
            [variationId]: { ...currentItem, [field]: finalValue }
        };
    });
  };

  const calculateReturnValue = () => {
    return Object.keys(itemsToReturn).reduce((total, key) => {
      const item = itemsToReturn[key];
      if (item.checked) {
        return total + item.quantity * item.unitCost;
      }
      return total;
    }, 0);
  };

  const handleProcessReturn = () => {
    if (!foundPurchase) return;

    const returnedProducts = Object.keys(itemsToReturn).reduce((acc, key) => {
      const item = itemsToReturn[key];
      if (item.checked && item.quantity > 0) {
        acc.push({
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          variationId: key,
          variationName: item.variationName,
          quantity: item.quantity,
          unitCost: item.unitCost,
        });
      }
      return acc;
    }, [] as { medicineId: string; medicineName: string; variationId: string; variationName: string; quantity: number; unitCost: number; }[]);

    if (returnedProducts.length === 0) {
      addNotification("Please select items to return.", 'warning');
      return;
    }

    const returnAmount = calculateReturnValue();

    addPurchaseReturn({
      date: new Date().toISOString(),
      originalPurchaseInvoiceId: foundPurchase.invoiceId,
      supplierId: foundPurchase.supplierId,
      supplierName: foundPurchase.supplierName,
      returnedProducts,
      returnAmount,
    });
    
    addNotification(`Return processed for ${foundPurchase.invoiceId}. Value: ${formatCurrency(returnAmount, settings)}`, 'success');
    // Reset state
    setInvoiceIdSearch('');
    setFoundPurchase(null);
    setItemsToReturn({});
    setError('');
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Purchase Returns</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Return damaged or unwanted items to the supplier.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-slate-200">Process a New Return</h2>
          <form onSubmit={handleSearch} className="flex items-end gap-2">
            <div className="flex-grow">
              <label htmlFor="invoiceId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Original Purchase Invoice ID
              </label>
              <input
                type="text"
                id="invoiceId"
                value={invoiceIdSearch}
                onChange={e => setInvoiceIdSearch(e.target.value)}
                className="mt-1 block w-full p-2 border border-slate-300 rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                placeholder="e.g., PHD-9876"
                required
              />
            </div>
            <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 h-10">Find Purchase</button>
          </form>
          {error && <p className="text-danger-600 dark:text-danger-400 mt-2 text-sm">{error}</p>}
          
          {foundPurchase && (
            <div className="mt-6 space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">Purchase Details</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Invoice:</strong> {foundPurchase.invoiceId}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Supplier:</strong> {foundPurchase.supplierName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Date:</strong> {new Date(foundPurchase.purchaseDate).toLocaleDateString()}</p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Select Items to Return</h3>
                <div className="space-y-2">
                  {foundPurchase.products.map(p => (
                    <div key={p.variationId} className="flex items-center gap-4 p-2 border dark:border-slate-600 rounded-md">
                      <input type="checkbox"
                        className="h-5 w-5 rounded text-primary focus:ring-primary"
                        checked={itemsToReturn[p.variationId]?.checked || false}
                        onChange={e => handleItemChange(p.variationId, 'checked', e.target.checked)}
                      />
                      <div className="flex-grow">
                        <p className="font-medium dark:text-slate-300">{p.medicineName} - <span className="text-slate-500">{p.variationName}</span></p>
                        <p className="text-xs text-slate-500">Purchased: {p.quantity} @ {formatCurrency(p.unitCost, settings)}</p>
                      </div>
                      <input type="number"
                        min="1"
                        max={p.quantity}
                        value={itemsToReturn[p.variationId]?.quantity || 1}
                        onChange={e => handleItemChange(p.variationId, 'quantity', parseInt(e.target.value))}
                        className="w-20 p-1 border border-slate-300 rounded-md dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                        disabled={!itemsToReturn[p.variationId]?.checked}
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="text-right border-t dark:border-slate-600 pt-4 mt-4 space-y-2">
                <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                  Total Return Value: <span className="text-danger-600 dark:text-danger-400">{formatCurrency(calculateReturnValue(), settings)}</span>
                </p>
                <button onClick={handleProcessReturn} className="bg-accent-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-accent-600">
                  Process Return
                </button>
              </div>

            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-slate-200">Return History</h2>
          <div className="overflow-auto max-h-96">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 dark:bg-slate-700 dark:border-slate-600">
                <tr>
                  <th className="p-2 font-semibold">Date</th>
                  <th className="p-2 font-semibold">Original Invoice</th>
                   <th className="p-2 font-semibold">Supplier</th>
                  <th className="p-2 font-semibold text-right">Return Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {purchaseReturns.map(r => (
                  <tr key={r.id}>
                    <td className="p-2">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="p-2 font-mono text-xs">{r.originalPurchaseInvoiceId}</td>
                    <td className="p-2">{r.supplierName}</td>
                    <td className="p-2 text-right font-medium text-danger-600 dark:text-danger-400">{formatCurrency(r.returnAmount, settings)}</td>
                  </tr>
                ))}
                 {purchaseReturns.length === 0 && (
                    <tr><td colSpan={4} className="text-center p-8 text-slate-500">No purchase returns processed yet.</td></tr>
                 )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PurchaseReturns;