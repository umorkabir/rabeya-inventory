import React, { useState, useContext, useEffect, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../Icon';
import { Sale } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

interface SaleEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  saleToEdit: Sale | null;
}

const SaleEditModal: React.FC<SaleEditModalProps> = ({ isOpen, onClose, saleToEdit }) => {
  const { updateSale, customFieldDefinitions } = useContext(DataContext);
  const { settings } = useSettings();
  const { addNotification } = useNotification();
  
  const [customFields, setCustomFields] = useState<Record<string, any>>({});

  const saleCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Sale');
  }, [customFieldDefinitions]);

  useEffect(() => {
    if (saleToEdit) {
      setCustomFields(saleToEdit.customFields || {});
    }
  }, [saleToEdit]);

  const handleCustomFieldChange = (name: string, value: any, type: 'text' | 'number' | 'date' | 'boolean') => {
    let finalValue = value;
    if (type === 'boolean') {
        const target = value as React.ChangeEvent<HTMLInputElement>;
        finalValue = target.target.checked;
    }
    setCustomFields(prev => ({ ...prev, [name]: finalValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleToEdit) return;

    try {
        const updatedSale = { ...saleToEdit, customFields };
        updateSale(updatedSale);
        addNotification(`Sale ${saleToEdit.invoiceId} updated successfully.`, 'success');
        onClose();
    } catch (error: any) {
      addNotification(`Failed to update sale: ${error.message}`, 'error');
    }
  };

  if (!isOpen || !saleToEdit) return null;

  const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-2xl m-4 transform transition-all animate-fade-in-up max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Edit Sale: {saleToEdit.invoiceId}</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm mb-4 border-b pb-4 dark:border-slate-700">
            <div><strong>Customer:</strong> {saleToEdit.customerName}</div>
            <div><strong>Date:</strong> {new Date(saleToEdit.date).toLocaleString()}</div>
            <div><strong>Total Amount:</strong> {formatCurrency(saleToEdit.amount, settings)}</div>
            <div><strong>Sold By:</strong> {saleToEdit.soldBy}</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-2 -mr-2">
            {saleCustomFields.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {saleCustomFields.map(field => (
                        <div key={field.id}>
                            <label className="block text-sm font-medium">{field.label} {field.isRequired && <span className="text-danger-500">*</span>}</label>
                            {field.type === 'text' && <input type="text" value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value, field.type)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'number' && <input type="number" value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value, field.type)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'date' && <input type="date" value={customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value, field.type)} className={inputStyles} required={field.isRequired} />}
                            {field.type === 'boolean' && <input type="checkbox" checked={!!customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e, field.type)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-slate-500 py-8">No custom fields have been defined for Sales. You can add them under System {">"} Custom Fields.</p>
            )}
        </form>

         <div className="mt-8 flex justify-end space-x-3 flex-shrink-0">
            <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200">Cancel</button>
            <button type="submit" onClick={handleSubmit} className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
};

export default SaleEditModal;
