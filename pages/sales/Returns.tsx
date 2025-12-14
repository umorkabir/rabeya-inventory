import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Sale } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { useNotification } from '../../context/NotificationContext';

type ItemsToReturnState = {
  [variationId: string]: {
    checked: boolean;
    quantity: number;
    maxQuantity: number;
    unitPrice: number;
    medicineName: string;
    variationName: string;
    medicineId: string;
  }
}

const Returns: React.FC = () => {
  const { sales, addSaleReturn, saleReturns } = useContext(DataContext);
  const { settings } = useSettings();
  const { addNotification } = useNotification();
  const [invoiceIdSearch, setInvoiceIdSearch] = useState('');
  const [foundSale, setFoundSale] = useState<Sale | null>(null);
  const [itemsToReturn, setItemsToReturn] = useState<ItemsToReturnState>({});
  const [error, setError] = useState<string>('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFoundSale(null);
    setItemsToReturn({});
    const sale = sales.find(p => p.invoiceId.toLowerCase() === invoiceIdSearch.toLowerCase());
    if (sale) {
      setFoundSale(sale);
      const initialItemsState: ItemsToReturnState = {};
      sale.products.forEach(p => {
        initialItemsState[p.variationId] = {
          checked: false,
          quantity: 1,
          maxQuantity: p.quantity,
          unitPrice: p.unitPrice,
          medicineName: p.medicineName,
          variationName: p.variationName,
          medicineId: p.medicineId,
        };
      });
      setItemsToReturn(initialItemsState);
    } else {
      setError('Invoice ID not found.');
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

  const calculateRefund = () => {
    return Object.keys(itemsToReturn).reduce((total, key) => {
      const item = itemsToReturn[key];
      if (item.checked) {
        return total + item.quantity * item.unitPrice;
      }
      return total;
    }, 0);
  };

  const handleProcessReturn = () => {
    if (!foundSale) return;

    const returnedProducts = Object.keys(itemsToReturn).reduce((acc, key) => {
      const item = itemsToReturn[key];
      if (item.checked && item.quantity > 0) {
        acc.push({
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          variationId: key,
          variationName: item.variationName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        });
      }
      return acc;
    }, [] as { medicineId: string; medicineName: string; variationId: string; variationName: string; quantity: number; unitPrice: number; }[]);

    if (returnedProducts.length === 0) {
      addNotification("Please select items to return.", 'warning');
      return;
    }

    const refundAmount = calculateRefund();

    addSaleReturn({
      date: new Date().toISOString(),
      originalInvoiceId: foundSale.invoiceId,
      customerId: foundSale.customerId,
      customerName: foundSale.customerName,
      returnedProducts,
      refundAmount,
      refundPaid: refundAmount, // Assume full refund is paid
    });
    
    addNotification(`Return processed for ${foundSale.invoiceId}. Refund: ${formatCurrency(refundAmount, settings)}`, 'success');
    // Reset state
    setInvoiceIdSearch('');
    setFoundSale(null);
    setItemsToReturn({});
    setError('');
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Sales Returns</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Manage and process customer returns by looking up an original sale invoice.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-semibold mb-4 text-slate-900 dark:text-slate-200">Process a New Return</h2>
          <form onSubmit={handleSearch} className="flex items-end gap-2">
            <div className="flex-grow">
              <label htmlFor="invoiceId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Original Invoice ID
              </label>
              <input
                type="text"
                id="invoiceId"
                value={invoiceIdSearch}
                onChange={e => setInvoiceIdSearch(e.target.value)}
                className="mt-1 block w-full p-2 border border-slate-300 rounded-md dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                placeholder="e.g., INV-123456"
                required
              />
            </div>
            <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 h-10">Find Sale</button>
          </form>
          {error && <p className="text-danger-600 dark:text-danger-400 mt-2 text-sm">{error}</p>}
          
          {foundSale && (
            <div className="mt-6 space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">Sale Details</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Invoice:</strong> {foundSale.invoiceId}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Customer:</strong> {foundSale.customerName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Date:</strong> {new Date(foundSale.date).toLocaleDateString()}</p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Select Items to Return</h3>
                <div className="space-y-2">
                  {foundSale.products.map(p => (
                    <div key={p.variationId} className="flex items-center gap-4 p-2 border dark:border-slate-600 rounded-md">
                      <input type="checkbox"
                        className="h-5 w-5 rounded text-primary focus:ring-primary"
                        checked={itemsToReturn[p.variationId]?.checked || false}
                        onChange={e => handleItemChange(p.variationId, 'checked', e.target.checked)}
                      />
                      <div className="flex-grow">
                        <p className="font-medium dark:text-slate-300">{p.medicineName} - <span className="text-slate-500">{p.variationName}</span></p>
                        <p className="text-xs text-slate-500">Purchased: {p.quantity} @ {formatCurrency(p.unitPrice, settings)}</p>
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
                  Total Refund: <span className="text-accent-600 dark:text-accent-400">{formatCurrency(calculateRefund(), settings)}</span>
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
                  <th className="p-2 font-semibold text-right">Refund Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {saleReturns.map(r => (
                  <tr key={r.id}>
                    <td className="p-2">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="p-2 font-mono text-xs">{r.originalInvoiceId}</td>
                    <td className="p-2 text-right font-medium text-danger-600 dark:text-danger-400">-{formatCurrency(r.refundAmount, settings)}</td>
                  </tr>
                ))}
                 {saleReturns.length === 0 && (
                    <tr><td colSpan={3} className="text-center p-8 text-slate-500">No returns processed yet.</td></tr>
                 )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Returns;