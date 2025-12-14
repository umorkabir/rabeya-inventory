import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Subscription } from '../../types';

const Subscriptions: React.FC = () => {
  const { customers, products, subscriptions, addSubscription, updateSubscription } = useContext(DataContext);
  
  const getInitialVariationKey = () => {
    if (products.length > 0 && products[0].variations.length > 0) {
      return `${products[0].id}|${products[0].variations[0].id}`;
    }
    return '';
  };

  const [formState, setFormState] = useState({
    customerId: customers[0]?.id || '',
    variationKey: getInitialVariationKey(),
    quantity: 1,
    frequencyDays: 30,
    startDate: new Date().toISOString().split('T')[0],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find(c => c.id === formState.customerId);
    const [productId, variationId] = formState.variationKey.split('|');
    const product = products.find(p => p.id === productId);
    const variation = product?.variations.find(v => v.id === variationId);

    if (!customer || !product || !variation) {
      alert("Please select a valid customer and product variation.");
      return;
    }
    
    addSubscription({
      customerId: formState.customerId,
      customerName: customer.name,
      productId: product.id,
      productName: product.name,
      variationId: variation.id,
      variationName: variation.name,
      quantity: Number(formState.quantity),
      frequencyDays: Number(formState.frequencyDays),
      startDate: formState.startDate,
      status: 'active',
    });

    // Reset form
    setFormState({
      customerId: customers[0]?.id || '',
      variationKey: getInitialVariationKey(),
      quantity: 1,
      frequencyDays: 30,
      startDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleUpdateStatus = (subscription: Subscription, status: Subscription['status']) => {
    updateSubscription({ ...subscription, status });
  };
  
  const getStatusBadge = (status: Subscription['status']) => {
    const styles = {
      active: 'bg-accent-100 text-accent-800 dark:bg-accent-900/60 dark:text-accent-200',
      paused: 'bg-warning-100 text-warning-800 dark:bg-warning-900/60 dark:text-warning-200',
      cancelled: 'bg-danger-100 text-danger-800 dark:bg-danger-900/60 dark:text-danger-200',
    };
    return <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Subscriptions</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Manage recurring customer subscriptions for refills.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <h2 className="text-xl font-semibold mb-4 dark:text-slate-200">Create New Subscription</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="customerId" className="block text-sm font-medium">Customer</label>
                <select name="customerId" id="customerId" value={formState.customerId} onChange={handleInputChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600">
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="variationKey" className="block text-sm font-medium">Product Variation</label>
                <select name="variationKey" id="variationKey" value={formState.variationKey} onChange={handleInputChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600">
                    {products.map(p => (
                        <optgroup label={p.name} key={p.id}>
                            {p.variations.map(v => (
                                <option key={v.id} value={`${p.id}|${v.id}`}>{v.name}</option>
                            ))}
                        </optgroup>
                    ))}
                </select>
              </div>
               <div>
                <label htmlFor="quantity" className="block text-sm font-medium">Quantity</label>
                <input type="number" name="quantity" id="quantity" min="1" value={formState.quantity} onChange={handleInputChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600" />
              </div>
              <div>
                <label htmlFor="frequencyDays" className="block text-sm font-medium">Frequency (in days)</label>
                <input type="number" name="frequencyDays" id="frequencyDays" min="1" value={formState.frequencyDays} onChange={handleInputChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600" />
              </div>
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium">Start Date</label>
                <input type="date" name="startDate" id="startDate" value={formState.startDate} onChange={handleInputChange} className="mt-1 block w-full p-2 border rounded-md dark:bg-slate-700 dark:border-slate-600" />
              </div>
              <button type="submit" className="w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                Create Subscription
              </button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-xl font-semibold mb-4 dark:text-slate-200">Active Subscriptions</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 dark:bg-slate-700 dark:border-slate-600">
                  <tr>
                    <th className="p-3 font-semibold">Customer</th>
                    <th className="p-3 font-semibold">Product</th>
                    <th className="p-3 font-semibold text-center">Frequency</th>
                    <th className="p-3 font-semibold text-center">Status</th>
                    <th className="p-3 font-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {subscriptions.map(s => (
                    <tr key={s.id}>
                      <td className="p-3">{s.customerName}</td>
                      <td className="p-3">{s.productName} ({s.variationName}) (x{s.quantity})</td>
                      <td className="p-3 text-center">Every {s.frequencyDays} days</td>
                      <td className="p-3 text-center">{getStatusBadge(s.status)}</td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center items-center space-x-1">
                          {s.status === 'active' && <button onClick={() => handleUpdateStatus(s, 'paused')} className="text-warning-500 p-1" title="Pause"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1zm5 0a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>}
                          {s.status === 'paused' && <button onClick={() => handleUpdateStatus(s, 'active')} className="text-accent-500 p-1" title="Resume"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg></button>}
                          {s.status !== 'cancelled' && <button onClick={() => handleUpdateStatus(s, 'cancelled')} className="text-danger-500 p-1" title="Cancel"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {subscriptions.length === 0 && (
                    <tr><td colSpan={5} className="text-center p-8 text-slate-500">No subscriptions created yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
