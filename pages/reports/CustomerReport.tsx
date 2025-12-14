import React, { useContext, useMemo, useState } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { calculateCustomerDue } from '../../utils/calculations';
import Icon from '../../components/Icon';
import ActionDropdown from '../../components/common/ActionDropdown';

const KpiCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
  <Card className={`p-4 border-l-4 card-print-styles ${color}`}>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
  </Card>
);

interface CustomerReportProps {
    onViewCustomer: (customerId: string) => void;
    onEditCustomer: (customerId: string) => void;
}

const CustomerReport: React.FC<CustomerReportProps> = ({ onViewCustomer, onEditCustomer }) => {
    const { customers, sales, saleReturns, customerPayments, customerGroups } = useContext(DataContext);
    const { settings } = useSettings();
    const [searchTerm, setSearchTerm] = useState('');

    const customerData = useMemo(() => {
        const data = customers.map(c => {
            const customerSales = sales.filter(s => s.customerId === c.id);
            const totalSpent = customerSales.reduce((sum, s) => sum + s.amount, 0);
            const dueAmount = calculateCustomerDue(c, sales, saleReturns, customerPayments);
            const lastPurchase = customerSales.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

            return {
                ...c,
                totalSpent,
                orderCount: customerSales.length,
                dueAmount,
                lastPurchaseDate: lastPurchase?.date,
            };
        });
        
        const totalSalesToCustomers = data.reduce((sum, c) => sum + c.totalSpent, 0);
        const totalDue = data.reduce((sum, c) => sum + (c.dueAmount > 0 ? c.dueAmount : 0), 0);

        return {
            customerDetails: data.sort((a,b) => b.totalSpent - a.totalSpent),
            totalCustomers: customers.length,
            totalSalesToCustomers,
            totalDue
        };
    }, [customers, sales, saleReturns, customerPayments]);
    
    const filteredCustomerDetails = useMemo(() => {
        return customerData.customerDetails.filter(c =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.phone.includes(searchTerm) ||
            (c.customId && c.customId.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [customerData.customerDetails, searchTerm]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <header className="no-print">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Customer Report</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">Insights into your customer base.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <KpiCard title="Total Customers" value={customerData.totalCustomers} color="border-primary" />
                <KpiCard title="Total Sales to Customers" value={formatCurrency(customerData.totalSalesToCustomers, settings)} color="border-accent" />
                <KpiCard title="Total Outstanding Due" value={formatCurrency(customerData.totalDue, settings)} color="border-danger" />
            </div>

            <Card className="no-print">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <label htmlFor="show-entries" className="text-sm">Show</label>
                        <select id="show-entries" className="form-select !w-20 !py-1">
                            <option>25</option>
                            <option>50</option>
                            <option>100</option>
                        </select>
                        <span className="text-sm">entries</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-full sm:w-auto">
                            <input 
                                type="text"
                                placeholder="Search customer..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-input !py-1"
                            />
                        </div>
                        <button onClick={handlePrint} className="btn btn-secondary !py-1 flex items-center gap-2">
                            <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                            <span>Print</span>
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="p-0 card-print-styles">
                 <div className="p-6 border-b border-slate-200 dark:border-slate-700">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-200">Top Customers by Spending</h2>
                </div>
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-3 font-semibold uppercase text-slate-500">Customer</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Join Date</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Group</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center">Orders</th>
                                <th className="p-3 font-semibold uppercase text-slate-500">Last Purchase</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Total Spent</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Credit Limit</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-right">Current Due</th>
                                <th className="p-3 font-semibold uppercase text-slate-500 text-center no-print">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomerDetails.map(c => {
                                const group = customerGroups.find(g => g.id === c.groupId)?.name || 'N/A';
                                return (
                                <tr key={c.id} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-3"><p>{c.name}</p><p className="text-xs text-slate-500">{c.phone}</p></td>
                                    <td className="p-3">{new Date(c.joinDate).toLocaleDateString()}</td>
                                    <td className="p-3">{group}</td>
                                    <td className="p-3 text-center">{c.orderCount}</td>
                                    <td className="p-3">{c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : 'N/A'}</td>
                                    <td className="p-3 text-right font-medium">{formatCurrency(c.totalSpent, settings)}</td>
                                    <td className="p-3 text-right">{c.creditLimit > 0 ? formatCurrency(c.creditLimit, settings) : '-'}</td>
                                    <td className={`p-3 text-right font-bold ${c.dueAmount > 0 ? 'text-danger' : ''}`}>{formatCurrency(c.dueAmount, settings)}</td>
                                    <td className="p-3 text-center no-print">
                                        <ActionDropdown actions={[
                                            { label: 'View Profile', onClick: () => onViewCustomer(c.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" /><path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.18l.88-1.32a1.651 1.651 0 011.515-.882H16.94a1.651 1.651 0 011.515.882l.88 1.32a1.651 1.651 0 010 1.18l-.88 1.32a1.651 1.651 0 01-1.515.882H3.06a1.651 1.651 0 01-1.515-.882l-.88-1.32zM10 15a5 5 0 100-10 5 5 0 000 10z" clipRule="evenodd" /></svg> },
                                            { label: 'Edit', onClick: () => onEditCustomer(c.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                                        ]} />
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default CustomerReport;