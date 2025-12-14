import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { calculateCustomerDue } from '../../utils/calculations';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

const CustomerLedger: React.FC = () => {
    const { customers, sales, saleReturns, customerPayments } = useContext(DataContext);
    const { settings } = useSettings();
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');

    const ledgerData = useMemo(() => {
        if (!selectedCustomerId) return { transactions: [], finalBalance: 0, totalPurchased: 0, totalPaid: 0 };
        
        const customer = customers.find(c => c.id === selectedCustomerId);
        if (!customer) return { transactions: [], finalBalance: 0, totalPurchased: 0, totalPaid: 0 };

        let runningBalance = customer.openingBalance;
        
        const transactions: any[] = [];
        
        // 1. Opening Balance
        if(customer.openingBalance !== 0) {
            transactions.push({
                date: customer.joinDate,
                type: 'Opening Balance',
                details: 'Starting balance',
                debit: customer.openingBalance > 0 ? customer.openingBalance : 0,
                credit: customer.openingBalance < 0 ? Math.abs(customer.openingBalance) : 0,
            });
        }
        
        // 2. Sales (Debit for total amount, Credit for amount paid during sale)
        const customerSales = sales
            .filter(s => s.customerId === selectedCustomerId && s.status === 'Completed')
            .flatMap(s => [
                { date: s.date, type: 'Sale', details: `Invoice: ${s.invoiceId}`, debit: s.amount, credit: 0 },
                s.totalPaid > 0 ? { date: s.date, type: 'Payment (on Sale)', details: `Paid on Invoice: ${s.invoiceId}`, debit: 0, credit: s.totalPaid } : null
            ]).filter(Boolean);

        // 3. Standalone Payments
        const customerSpecificPayments = customerPayments
            .filter(p => p.customerId === selectedCustomerId)
            .map(p => ({
                date: p.date,
                type: 'Payment',
                details: p.notes || `Payment via ${p.paymentMethod}`,
                debit: 0,
                credit: p.amount,
            }));

        // 4. Sale Returns
        const customerSaleReturns = saleReturns
            .filter(r => r.customerId === selectedCustomerId)
            .map(r => ({
                date: r.date,
                type: 'Sale Return',
                details: `Return for Invoice: ${r.originalInvoiceId}`,
                debit: 0,
                credit: r.refundAmount,
            }));
            
        // Combine and sort all dated transactions
        const combined = [...(customerSales as any[]), ...customerSpecificPayments, ...customerSaleReturns]
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
        // Calculate totals for summary cards
        const totalPurchased = combined.reduce((sum, item) => sum + (item.debit || 0), 0) + Math.max(0, customer.openingBalance);
        const totalPaid = combined.reduce((sum, item) => sum + (item.credit || 0), 0) + Math.abs(Math.min(0, customer.openingBalance));
        
        const allTransactions = [...transactions, ...combined]
             .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        const finalTransactions = allTransactions.map(item => {
            runningBalance += (item.debit || 0) - (item.credit || 0);
            return {
                ...item,
                balance: runningBalance,
            };
        });
        
        const finalBalance = calculateCustomerDue(customer, sales, saleReturns, customerPayments);

        return { transactions: finalTransactions, finalBalance, totalPurchased, totalPaid };

    }, [selectedCustomerId, customers, sales, saleReturns, customerPayments]);

    const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Customer Ledger</h1>
                    <p className="mt-1 text-text-secondary">
                        View a detailed statement of all transactions for a specific customer.
                    </p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button onClick={() => window.print()} className="btn btn-secondary no-print">
                      <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                      <span>Print</span>
                    </button>
                </div>
            </header>

            <Card className="p-0 card-print-styles">
                <div className="p-6 border-b border-border no-print">
                    <label htmlFor="customerSelect" className="block text-sm font-medium mb-1">Select Customer</label>
                    <select
                        id="customerSelect"
                        value={selectedCustomerId}
                        onChange={e => setSelectedCustomerId(e.target.value)}
                        className="form-select w-full md:w-1/3"
                    >
                        <option value="">-- Select a Customer --</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                 {selectedCustomer && (
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-subtle/30">
                        <div className="p-4 bg-card rounded-lg card-print-styles">
                            <p className="text-sm text-text-secondary">Total Purchased</p>
                            <p className="text-2xl font-bold">{formatCurrency(ledgerData.totalPurchased, settings)}</p>
                        </div>
                        <div className="p-4 bg-card rounded-lg card-print-styles">
                            <p className="text-sm text-text-secondary">Total Paid</p>
                            <p className="text-2xl font-bold text-accent">{formatCurrency(ledgerData.totalPaid, settings)}</p>
                        </div>
                        <div className="p-4 bg-card rounded-lg card-print-styles">
                            <p className="text-sm text-text-secondary">Final Due Balance</p>
                            <p className={`text-2xl font-bold ${ledgerData.finalBalance > 0 ? 'text-danger' : 'text-text-primary'}`}>
                                {formatCurrency(ledgerData.finalBalance, settings)}
                            </p>
                        </div>
                    </div>
                 )}
                 <div className="overflow-x-auto print:overflow-visible">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Details</th>
                                <th className="text-right">Debit</th>
                                <th className="text-right">Credit</th>
                                <th className="text-right">Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ledgerData.transactions.map((t, index) => (
                                <tr key={index}>
                                    <td className="text-sm">{new Date(t.date).toLocaleDateString()}</td>
                                    <td className="text-sm font-medium">{t.type}</td>
                                    <td className="text-sm">{t.details}</td>
                                    <td className="text-sm text-right font-mono text-text-primary">{t.debit > 0 ? formatCurrency(t.debit, settings) : '-'}</td>
                                    <td className="text-sm text-right font-mono text-accent">{t.credit > 0 ? formatCurrency(t.credit, settings) : '-'}</td>
                                    <td className="text-sm text-right font-bold text-text-primary">{formatCurrency(t.balance, settings)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {selectedCustomerId && ledgerData.transactions.length === 0 && <p className="text-center py-12 text-text-secondary">No transactions found for this customer.</p>}
                     {!selectedCustomerId && <p className="text-center py-12 text-text-secondary no-print">Please select a customer to view their ledger.</p>}
                </div>
            </Card>
        </div>
    );
};

export default CustomerLedger;
