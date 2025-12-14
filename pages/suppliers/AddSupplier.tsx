import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';

interface AddSupplierProps {
  onSupplierCreated: (supplierId: string) => void;
}

const AddSupplier: React.FC<AddSupplierProps> = ({ onSupplierCreated }) => {
  const { addSupplier, customFieldDefinitions } = useContext(DataContext);
  const [supplier, setSupplier] = useState({
    company: '',
    name: '',
    phone: '',
    customFields: {} as Record<string, any>,
  });
  const [isCreating, setIsCreating] = useState(false);
  const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  const supplierCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Supplier');
  }, [customFieldDefinitions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSupplier(prev => ({ ...prev, [name]: value }));
  };

  const handleCustomFieldChange = (name: string, value: any) => {
    setSupplier(prev => ({
        ...prev,
        customFields: {
            ...prev.customFields,
            [name]: value
        }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier.company.trim()) {
      alert('Please fill out the company name.');
      return;
    }
    setIsCreating(true);
    const newSupplier = await addSupplier({
      company: supplier.company.trim(),
      name: supplier.name.trim(),
      phone: supplier.phone.trim(),
      address: '',
      openingBalance: 0,
      customFields: supplier.customFields,
    });
    onSupplierCreated(newSupplier.id);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Add New Supplier</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Create a new supplier profile. More details can be added after creation.
        </p>
      </header>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="company" className="block text-sm font-medium">Company Name <span className="text-danger-500">*</span></label>
            <input type="text" id="company" name="company" value={supplier.company} onChange={handleChange} className={inputStyles} required autoFocus />
          </div>
          <div>
            <label htmlFor="name" className="block text-sm font-medium">Contact Person Name</label>
            <input type="text" id="name" name="name" value={supplier.name} onChange={handleChange} className={inputStyles} />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
            <input type="tel" id="phone" name="phone" value={supplier.phone} onChange={handleChange} className={inputStyles} />
          </div>

          {supplierCustomFields.length > 0 && (
            <div className="pt-4 mt-4 border-t dark:border-slate-700">
                <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {supplierCustomFields.map(field => (
                        <div key={field.id}>
                            <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                {field.label} {field.isRequired && <span className="text-danger-500">*</span>}
                            </label>
                            {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={supplier.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={supplier.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={supplier.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!supplier.customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
                        </div>
                    ))}
                </div>
            </div>
          )}

          <div className="pt-2">
            <button type="submit" disabled={isCreating} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary/90 disabled:bg-slate-400">
              {isCreating ? 'Creating...' : 'Create Supplier & Continue'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddSupplier;
