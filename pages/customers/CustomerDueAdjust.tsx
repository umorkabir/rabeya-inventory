import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { calculateCustomerDue } from '../../utils/calculations';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

const CustomerDueAdjust: React.FC = () => {
    const { customers, customerGroups, customerPayments, addCustomerPayment, addBulkCustomerPayments, sales, saleReturns } = useContext(DataContext);
    const { addNotification } = useNotification();
    const { settings } = useSettings();

    const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');

    // State for single adjustment
    const [customerId, setCustomerId] = useState<string>(customers[0]?.id || '');
    const [adjustmentType, setAdjustmentType] = useState<'add' | 'reduce'>('reduce');
    const [amount, setAmount] = useState<number | ''>('');
    const [reason, setReason] = useState('');

    // State for bulk adjustment
    const [customerGroupId, setCustomerGroupId] = useState<string>(customerGroups[0]?.id || '');
    const [bulkAdjustmentType, setBulkAdjustmentType] = useState<'add' | 'reduce'>('reduce');
    const [bulkAmount, setBulkAmount] = useState<number | ''>('');
    const [bulkReason, setBulkReason] = useState('');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // State for history filtering
    const [filterCustomerId, setFilterCustomerId] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');

    const currentDue = useMemo(() => {
        const customer = customers.find(c => c.id === customerId);
        if (!customer) return 0;
        return calculateCustomerDue(customer, sales, saleReturns, customerPayments);
    }, [customerId, customers, sales, saleReturns, customerPayments]);

    const adjustmentAmount = useMemo(() => {
        if (amount === '') return 0;
        return adjustmentType === 'reduce' ? -amount : +amount;
    }, [amount, adjustmentType]);

    const newDue = currentDue + adjustmentAmount;

    const filteredHistory = useMemo(() => {
        return customerPayments
            .filter(p => {
                if (p.paymentMethod !== 'Adjustment') return false;
                if (filterCustomerId && p.customerId !== filterCustomerId) return false;
                if (filterDateFrom) {
                    if (new Date(p.date) < new Date(filterDateFrom)) return false;
                }
                if (filterDateTo) {
                    const toDate = new Date(filterDateTo);
                    toDate.setHours(23, 59, 59, 999);
                    if (new Date(p.date) > toDate) return false;
                }
                return true;
            })
            .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [customerPayments, filterCustomerId, filterDateFrom, filterDateTo]);

    const handleSingleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const customer = customers.find(c => c.id === customerId);
        if (!customer || !amount || amount <= 0) {
            addNotification('Please select a customer and enter a valid amount.', 'error');
            return;
        }

        const paymentAmount = adjustmentType === 'reduce' ? amount : -amount;

        addCustomerPayment({
            date: new Date().toISOString(),
            customerId: customer.id,
            customerName: customer.name,
            amount: paymentAmount,
            paymentMethod: 'Adjustment',
            notes: reason || `Manual adjustment (${adjustmentType})`,
            adjustmentType: 'Single'
        });

        addNotification(`Due balance for ${customer.name} adjusted successfully.`, 'success');
        
        setAmount('');
        setReason('');
    };
    
    const handleBulkSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerGroupId || !bulkAmount || bulkAmount <= 0 || !bulkReason) {
            addNotification('Please select a group and fill out all fields for bulk adjustment.', 'error');
            return;
        }
        setIsConfirmOpen(true);
    };

    const handleConfirmBulkSubmit = () => {
        if (!bulkAmount) return;
        const customersInGroup = customers.filter(c => c.groupId === customerGroupId);
        if (customersInGroup.length === 0) {
            addNotification('No customers found in the selected group.', 'warning');
            setIsConfirmOpen(false);
            return;
        }
        
        const paymentAmount = bulkAdjustmentType === 'reduce' ? bulkAmount : -bulkAmount;
        
        const payments = customersInGroup.map(customer => ({
            date: new Date().toISOString(),
            customerId: customer.id,
            customerName: customer.name,
            amount: paymentAmount,
            paymentMethod: 'Adjustment' as const,
            notes: bulkReason,
            adjustmentType: 'Bulk' as const
        }));

        addBulkCustomerPayments(payments);
        addNotification(`Applied bulk adjustment to ${customersInGroup.length} customers.`, 'success');

        setIsConfirmOpen(false);
        setBulkAmount('');
        setBulkReason('');
    };

    const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

    const TabButton = ({ tab, label }: { tab: 'single' | 'bulk', label: string }) => (
        <button
          onClick={() => setActiveTab(tab)}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === tab
              ? 'bg-white dark:bg-slate-800 border-b-0 border-t border-x border-slate-200 dark:border-slate-700 text-primary'
              : 'bg-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'
          }`}
        >
          {label}
        </button>
      );

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Customer Due Adjustment</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    Manually add to or reduce customer due balances, individually or in bulk.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <div className="border-b border-slate-200 dark:border-slate-700 -mb-px">
                        <TabButton tab="single" label="Single Customer" />
                        <TabButton tab="bulk" label="Bulk Adjustment" />
                    </div>
                    <Card className="rounded-t-none">
                        {activeTab === 'single' && (
                            <form onSubmit={handleSingleSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="customerId" className="block text-sm font-medium">Customer</label>
                                    <select id="customerId" value={customerId} onChange={e => setCustomerId(e.target.value)} className={inputStyles} required>
                                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                
                                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg text-sm space-y-1">
                                    <div className="flex justify-between"><span>Current Due:</span> <span className="font-semibold">{formatCurrency(currentDue, settings)}</span></div>
                                    <div className={`flex justify-between ${adjustmentAmount > 0 ? 'text-danger' : 'text-success'}`}><span>Adjustment:</span> <span className="font-semibold">{formatCurrency(adjustmentAmount, settings)}</span></div>
                                    <div className="flex justify-between font-bold border-t pt-1 mt-1 border-slate-200 dark:border-slate-600"><span>New Due:</span> <span>{formatCurrency(newDue, settings)}</span></div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium">Adjustment Type</label>
                                    <div className="mt-2 flex space-x-4">
                                       <label className="flex items-center"><input type="radio" value="reduce" checked={adjustmentType === 'reduce'} onChange={() => setAdjustmentType('reduce')} className="form-radio text-primary" /> <span className="ml-2">Reduce Due (Credit)</span></label>
                                       <label className="flex items-center"><input type="radio" value="add" checked={adjustmentType === 'add'} onChange={() => setAdjustmentType('add')} className="form-radio text-primary" /> <span className="ml-2">Add to Due (Debit)</span></label>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="amount" className="block text-sm font-medium">Amount</label>
                                    <input type="number" id="amount" value={amount} onChange={e => setAmount(parseFloat(e.target.value) || '')} min="0.01" step="0.01" className={inputStyles} required />
                                </div>
                                <div>
                                    <label htmlFor="reason" className="block text-sm font-medium">Reason</label>
                                    <input type="text" id="reason" value={reason} onChange={e => setReason(e.target.value)} className={inputStyles} placeholder="e.g., Waived balance, Returned check fee" required/>
                                </div>
                                <button type="submit" className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                                    Apply Adjustment
                                </button>
                            </form>
                        )}
                        {activeTab === 'bulk' && (
                             <form onSubmit={handleBulkSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="customerGroupId" className="block text-sm font-medium">Customer Group</label>
                                    <select id="customerGroupId" value={customerGroupId} onChange={e => setCustomerGroupId(e.target.value)} className={inputStyles} required>
                                        {customerGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Adjustment Type</label>
                                    <div className="mt-2 flex space-x-4">
                                       <label className="flex items-center"><input type="radio" value="reduce" checked={bulkAdjustmentType === 'reduce'} onChange={() => setBulkAdjustmentType('reduce')} className="form-radio text-primary" /> <span className="ml-2">Reduce Due (Credit)</span></label>
                                       <label className="flex items-center"><input type="radio" value="add" checked={bulkAdjustmentType === 'add'} onChange={() => setBulkAdjustmentType('add')} className="form-radio text-primary" /> <span className="ml-2">Add to Due (Debit)</span></label>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="bulkAmount" className="block text-sm font-medium">Amount</label>
                                    <input type="number" id="bulkAmount" value={bulkAmount} onChange={e => setBulkAmount(parseFloat(e.target.value) || '')} min="0.01" step="0.01" className={inputStyles} required />
                                </div>
                                <div>
                                    <label htmlFor="bulkReason" className="block text-sm font-medium">Reason</label>
                                    <input type="text" id="bulkReason" value={bulkReason} onChange={e => setBulkReason(e.target.value)} className={inputStyles} placeholder="e.g., Annual fee, Holiday credit" required/>
                                </div>
                                <button type="submit" className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                                    Apply Bulk Adjustment
                                </button>
                            </form>
                        )}
                    </Card>
                </div>
                
                <div className="lg:col-span-2">
                    <Card className="p-0">
                         <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-200">Adjustment History</h2>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div>
                                    <label htmlFor="filterCustomer" className="text-xs">Filter by Customer</label>
                                    <select id="filterCustomer" value={filterCustomerId} onChange={e => setFilterCustomerId(e.target.value)} className={inputStyles}>
                                        <option value="">All Customers</option>
                                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="filterDateFrom" className="text-xs">From</label>
                                    <input type="date" id="filterDateFrom" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className={inputStyles} />
                                </div>
                                <div>
                                    <label htmlFor="filterDateTo" className="text-xs">To</label>
                                    <input type="date" id="filterDateTo" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className={inputStyles} />
                                </div>
                             </div>
                        </div>
                        <div className="overflow-x-auto max-h-[60vh]">
                            <table className="w-full text-left">
                                <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700 sticky top-0">
                                    <tr>
                                        <th className="p-4 font-semibold text-sm uppercase">Date</th>
                                        <th className="p-4 font-semibold text-sm uppercase">Customer</th>
                                        <th className="p-4 font-semibold text-sm uppercase">Reason</th>
                                        <th className="p-4 font-semibold text-sm uppercase text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {filteredHistory.map(adj => (
                                        <tr key={adj.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                            <td className="p-4 text-sm">{new Date(adj.date).toLocaleString()}</td>
                                            <td className="p-4 text-sm font-medium">{adj.customerName}</td>
                                            <td className="p-4 text-sm">{adj.notes} {adj.adjustmentType === 'Bulk' && <span className="text-xs bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded-full ml-2">Bulk</span>}</td>
                                            <td className={`p-4 text-sm text-right font-mono font-semibold ${adj.amount < 0 ? 'text-danger' : 'text-success'}`}>{formatCurrency(adj.amount, settings)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                             {filteredHistory.length === 0 && <p className="text-center py-12 text-slate-500">No manual due adjustments match your filters.</p>}
                        </div>
                    </Card>
                </div>
            </div>
            
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmBulkSubmit}
                title="Confirm Bulk Adjustment"
                type="danger"
                message={
                    <>
                        <p>You are about to apply a <strong>{bulkAdjustmentType === 'add' ? 'debit (add to due)' : 'credit (reduce due)'}</strong> of <strong>{formatCurrency(Number(bulkAmount), settings)}</strong> to all customers in the "<strong>{customerGroups.find(g => g.id === customerGroupId)?.name}</strong>" group.</p>
                        <p className="mt-2">Reason: <strong>{bulkReason}</strong></p>
                        <p className="mt-4 font-bold">This action cannot be undone. Are you sure you want to proceed?</p>
                    </>
                }
                confirmButtonText="Yes, Apply to All"
            />
        </div>
    );
};

export default CustomerDueAdjust;
