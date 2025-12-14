import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, Supplier } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

interface EditSupplierProps {
  setCurrentPage: (page: Page) => void;
  supplierId: string | null;
}

const EditSupplier: React.FC<EditSupplierProps> = ({ setCurrentPage, supplierId }) => {
  const { suppliers, updateSupplier, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  const supplierCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Supplier');
  }, [customFieldDefinitions]);

  useEffect(() => {
    if (supplierId) {
      const supplierToEdit = suppliers.find(s => s.id === supplierId);
       if (supplierToEdit && !supplierToEdit.customFields) {
          supplierToEdit.customFields = {};
      }
      setSupplier(supplierToEdit || null);
    }
  }, [supplierId, suppliers]);

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier) return;
    try {
        updateSupplier(supplier);
        addNotification('Supplier changes saved.', 'success');
    } catch (err) {
        addNotification('Error saving supplier.', 'error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!supplier) return;
    const { name, value } = e.target;
    setSupplier(prev => prev ? { ...prev, [name]: name === 'openingBalance' ? parseFloat(value) : value } : null);
  };
  
  const handleCustomFieldChange = (name: string, value: any) => {
    if (!supplier) return;
    setSupplier(prev => {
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

  if (!supplier) {
      return (
          <div className="text-center p-8">
              <p className="dark:text-slate-300">Loading supplier data or no supplier selected...</p>
              <button onClick={() => setCurrentPage('suppliers_manage')} className="mt-4 text-primary hover:underline">Go to Manage Suppliers</button>
          </div>
      );
  }

  return (
    <div className="space-y-6">
        <form onSubmit={handleSaveChanges}>
            <header className="flex items-center justify-between">
                <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Edit Supplier</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    Editing details for {supplier.company}.
                </p>
                </div>
                 <div className="flex gap-2">
                    <button type="button" onClick={() => setCurrentPage('suppliers_manage')} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">
                        Done
                    </button>
                    <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                        Save Changes
                    </button>
                </div>
            </header>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Contact Person Name <span className="text-red-500">*</span></label>
                        <input type="text" id="name" name="name" value={supplier.name} onChange={handleChange} className={inputStyles} required />
                    </div>
                    <div>
                        <label htmlFor="company" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Company Name <span className="text-red-500">*</span></label>
                        <input type="text" id="company" name="company" value={supplier.company} onChange={handleChange} className={inputStyles} required />
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Phone Number <span className="text-red-500">*</span></label>
                        <input type="tel" id="phone" name="phone" value={supplier.phone} onChange={handleChange} className={inputStyles} required />
                    </div>
                    <div>
                        <label htmlFor="openingBalance" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Opening Balance</label>
                        <input type="number" step="0.01" id="openingBalance" name="openingBalance" value={supplier.openingBalance} onChange={handleChange} className={inputStyles} />
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="address" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Address</label>
                        <input type="text" id="address" name="address" value={supplier.address} onChange={handleChange} className={inputStyles} />
                    </div>
                </div>
                {supplierCustomFields.length > 0 && (
                    <div className="pt-6 mt-6 border-t dark:border-slate-700">
                        <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {supplierCustomFields.map(field => (
                                <div key={field.id}>
                                    <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                        {field.label} {field.isRequired && <span className="text-danger-500">*</span>}
                                    </label>
                                    {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={supplier.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={supplier.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={supplier.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!supplier.customFields?.[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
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

export default EditSupplier;
