import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, Customer, Sale, SaleReturn, CustomerPayment } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import { calculateCustomerDue } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatting';
import Icon from '../../components/Icon';

interface CustomerProfileProps {
  setCurrentPage: (page: Page) => void;
  customerId: string | null;
  onEditCustomer: (customerId: string) => void;
}

const CustomerProfile: React.FC<CustomerProfileProps> = ({ setCurrentPage, customerId, onEditCustomer }) => {
  const { customers, sales, saleReturns, customerPayments } = useContext(DataContext);
  const { settings } = useSettings();

  const customer = useMemo(() => {
    if (!customerId) return null;
    return customers.find(c => c.id === customerId);
  }, [customerId, customers]);

  const customerData = useMemo(() => {
    if (!customer) return null;
    const dueAmount = calculateCustomerDue(customer, sales, saleReturns, customerPayments);
    const customerSales = sales.filter(s => s.customerId === customer.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const totalSpent = customerSales.reduce((sum, s) => sum + s.amount, 0);

    return {
      dueAmount,
      totalSpent,
      sales: customerSales,
    }
  }, [customer, sales, saleReturns, customerPayments]);

  if (!customer || !customerData) {
    return (
      <div className="text-center p-8">
        <p>Customer not found or no ID provided.</p>
        <button onClick={() => setCurrentPage('customers_all')} className="mt-4 text-primary hover:underline">Go to All Customers</button>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{customer.name}</h1>
          <p className="mt-1 text-text-secondary">{customer.phone} • {customer.email}</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
            <button onClick={() => onEditCustomer(customer.id)} className="btn btn-secondary">
                <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                <span>Edit Profile</span>
            </button>
            <button onClick={() => setCurrentPage('customers_ledger')} className="btn btn-primary">
                View Ledger
            </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card><p>Total Spent</p><p className="text-2xl font-bold">{formatCurrency(customerData.totalSpent, settings)}</p></Card>
        <Card><p>Total Orders</p><p className="text-2xl font-bold">{customerData.sales.length}</p></Card>
        <Card><p>Loyalty Points</p><p className="text-2xl font-bold text-primary">{customer.loyaltyPoints || 0}</p></Card>
        <Card><p>Current Due</p><p className={`text-2xl font-bold ${customerData.dueAmount > 0 ? 'text-danger' : ''}`}>{formatCurrency(customerData.dueAmount, settings)}</p></Card>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-border">
          <h2 className="text-xl font-semibold">Purchase History</h2>
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th className="text-center">Items</th>
                <th className="text-right">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {customerData.sales.map(sale => (
                <tr key={sale.id}>
                  <td className="font-mono">{sale.invoiceId}</td>
                  <td>{new Date(sale.date).toLocaleDateString()}</td>
                  <td className="text-center">{sale.products.reduce((sum, p) => sum + p.quantity, 0)}</td>
                  <td className="text-right">{formatCurrency(sale.amount, settings)}</td>
                  <td>{sale.paymentStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default CustomerProfile;