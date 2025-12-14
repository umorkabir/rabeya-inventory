import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, Customer } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

interface EditCustomerProps {
  setCurrentPage: (page: Page) => void;
  customerId: string | null;
}

const EditCustomer: React.FC<EditCustomerProps> = ({ setCurrentPage, customerId }) => {
  const { customers, updateCustomer, customerGroups, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (customerId) {
      const customerToEdit = customers.find(c => c.id === customerId);
       if (customerToEdit && !customerToEdit.customFields) {
          customerToEdit.customFields = {};
      }
      setCustomer(customerToEdit || null);
    }
  }, [customerId, customers]);
  
  const handleSaveChanges = (e: React.FormEvent) => {
      e.preventDefault();
      if (!customer) return;
      try {
          updateCustomer(customer);
          addNotification('Customer changes saved.', 'success');
      } catch (e) {
          addNotification('Error saving customer.', 'error');
      }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!customer) return;
    const { name, value } = e.target;
    setCustomer(prev => prev ? { ...prev, [name]: (name === 'openingBalance' || name === 'creditLimit') ? parseFloat(value) : value } : null);
  };
  
  const handleCustomFieldChange = (name: string, value: any) => {
    if (!customer) return;
    setCustomer(prev => {
        if (!prev) return null;
        return {
            ...prev,
            customFields: {
                ...(prev.customFields || {}),
                [name]: value
            }
        };
    });
  };

  const customerCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Customer');
  }, [customFieldDefinitions]);

  if (!customer) {
      return (
          <div className="text-center p-8">
              <p className="text-text-secondary">Loading customer data or no customer selected...</p>
              <button onClick={() => setCurrentPage('customers_all')} className="mt-4 text-primary hover:underline">Go to All Customers</button>
          </div>
      );
  }

  return (
    <div className="space-y-6">
        <form onSubmit={handleSaveChanges}>
            <header className="flex items-center justify-between">
                <div>
                <h1 className="text-3xl font-bold">Edit Customer</h1>
                <p className="mt-1 text-text-secondary">
                    Editing details for {customer.name}.
                </p>
                </div>
                 <div className="flex gap-2">
                    <button type="button" onClick={() => setCurrentPage('customers_all')} className="btn btn-secondary">
                        Done
                    </button>
                    <button type="submit" className="btn btn-primary">
                        Save Changes
                    </button>
                </div>
            </header>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium">Full Name <span className="text-danger">*</span></label>
                        <input type="text" id="name" name="name" value={customer.name} onChange={handleChange} className="form-input" required />
                    </div>
                    <div>
                        <label htmlFor="customId" className="block text-sm font-medium">Customer ID</label>
                        <input type="text" id="customId" name="customId" value={customer.customId || ''} onChange={handleChange} className="form-input" />
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium">Phone Number <span className="text-danger">*</span></label>
                        <input type="tel" id="phone" name="phone" value={customer.phone} onChange={handleChange} className="form-input" required />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium">Email Address</label>
                        <input type="email" id="email" name="email" value={customer.email} onChange={handleChange} className="form-input" />
                    </div>
                    <div>
                        <label htmlFor="groupId" className="block text-sm font-medium">Customer Group</label>
                        <select id="groupId" name="groupId" value={customer.groupId} onChange={handleChange} className="form-select">
                            {customerGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="address" className="block text-sm font-medium">Address</label>
                        <input type="text" id="address" name="address" value={customer.address} onChange={handleChange} className="form-input" />
                    </div>
                    <div>
                        <label htmlFor="openingBalance" className="block text-sm font-medium">Opening Balance</label>
                        <input type="number" step="0.01" id="openingBalance" name="openingBalance" value={customer.openingBalance} onChange={handleChange} className="form-input" />
                    </div>
                    <div>
                        <label htmlFor="creditLimit" className="block text-sm font-medium">Credit Limit</label>
                        <input type="number" step="0.01" id="creditLimit" name="creditLimit" value={customer.creditLimit} onChange={handleChange} className="form-input" />
                    </div>
                </div>
                {customerCustomFields.length > 0 && (
                    <div className="pt-6 mt-6 border-t border-border">
                        <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {customerCustomFields.map(field => (
                                <div key={field.id}>
                                    <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                        {field.label} {field.isRequired && <span className="text-danger">*</span>}
                                    </label>
                                    {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={customer.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                    {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={customer.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                    {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={customer.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                    {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!customer.customFields?.[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="form-checkbox mt-2" />}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Card>
        </form>
    </div>
  );
};

export default EditCustomer;
