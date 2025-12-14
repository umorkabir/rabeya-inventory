import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { CustomerGroup } from '../../types';

interface AddNewCustomerProps {
  onCustomerCreated: (customerId: string) => void;
}

const AddNewCustomer: React.FC<AddNewCustomerProps> = ({ onCustomerCreated }) => {
  const { addCustomer, customerGroups, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();

  const [formState, setFormState] = useState({
    customId: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    groupId: customerGroups[0]?.id || '',
    creditLimit: 0,
    openingBalance: 0,
    customFields: {} as Record<string, any>,
    loyaltyPoints: 0,
  });

  const [isCreating, setIsCreating] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = ['creditLimit', 'openingBalance'].includes(name);
    setFormState(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || 0 : value }));
  };

  const handleCustomFieldChange = (name: string, value: any) => {
    setFormState(prev => ({
        ...prev,
        customFields: {
            ...prev.customFields,
            [name]: value
        }
    }));
  };

  const customerCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Customer');
  }, [customFieldDefinitions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.phone.trim()) {
      addNotification('Please fill out customer name and phone number.', 'warning');
      return;
    }
    setIsCreating(true);
    const newCustomer = await addCustomer({
      ...formState,
      businessName: '',
      taxNumber: '',
      payTerm: '',
      joinDate: new Date().toISOString(),
    });
    addNotification('Customer created successfully!', 'success');
    onCustomerCreated(newCustomer.id);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold">Add New Customer</h1>
        <p className="mt-1 text-text-secondary">
          Create a new customer profile. You will be taken to the edit page to add more details.
        </p>
      </header>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium">Full Name <span className="text-danger">*</span></label>
              <input type="text" id="name" name="name" value={formState.name} onChange={handleChange} className="form-input" required autoFocus />
            </div>
            <div>
              <label htmlFor="customId" className="block text-sm font-medium">Customer ID (Optional)</label>
              <input type="text" id="customId" name="customId" value={formState.customId} onChange={handleChange} className="form-input" placeholder="Auto-generated if left blank" />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium">Phone Number <span className="text-danger">*</span></label>
              <input type="tel" id="phone" name="phone" value={formState.phone} onChange={handleChange} className="form-input" required />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium">Email Address</label>
              <input type="email" id="email" name="email" value={formState.email} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label htmlFor="groupId" className="block text-sm font-medium">Customer Group</label>
              <select id="groupId" name="groupId" value={formState.groupId} onChange={handleChange} className="form-select">
                {customerGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium">Address</label>
              <input type="text" id="address" name="address" value={formState.address} onChange={handleChange} className="form-input" />
            </div>
             <div>
              <label htmlFor="openingBalance" className="block text-sm font-medium">Opening Balance</label>
              <input type="number" step="0.01" id="openingBalance" name="openingBalance" value={formState.openingBalance} onChange={handleChange} className="form-input" />
            </div>
             <div>
              <label htmlFor="creditLimit" className="block text-sm font-medium">Credit Limit</label>
              <input type="number" step="0.01" id="creditLimit" name="creditLimit" value={formState.creditLimit} onChange={handleChange} className="form-input" />
            </div>
          </div>
           {customerCustomFields.length > 0 && (
            <div className="pt-4 mt-4 border-t border-border">
                <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {customerCustomFields.map(field => (
                        <div key={field.id}>
                            <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                {field.label} {field.isRequired && <span className="text-danger">*</span>}
                            </label>
                            {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                            {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                            {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                            {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!formState.customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="form-checkbox mt-2" />}
                        </div>
                    ))}
                </div>
            </div>
          )}
          <div className="pt-2">
            <button type="submit" disabled={isCreating} className="btn btn-primary w-full !py-3 disabled:bg-slate-400">
              {isCreating ? 'Creating...' : 'Create Customer & Continue'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddNewCustomer;