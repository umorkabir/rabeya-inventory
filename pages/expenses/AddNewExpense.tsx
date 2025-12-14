import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

interface AddNewExpenseProps {
  setCurrentPage: (page: Page) => void;
}

const AddNewExpense: React.FC<AddNewExpenseProps> = ({ setCurrentPage }) => {
  const { expenseCategories, addExpense, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";
  
  const [formState, setFormState] = useState({
    date: new Date().toISOString().split('T')[0],
    categoryId: expenseCategories[0]?.id || '',
    title: '',
    amount: '',
    paymentMethod: 'Cash' as 'Cash' | 'Bank' | 'Mobile' | 'Cheque',
    paidTo: '',
    notes: '',
    customFields: {} as Record<string, any>,
  });

  const expenseCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Expense');
  }, [customFieldDefinitions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({...prev, [name]: value}));
  };
  
  const handleCustomFieldChange = (name: string, value: any) => {
    setFormState(prev => ({...prev, customFields: { ...prev.customFields, [name]: value }}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.categoryId || !formState.title || !formState.amount) {
        addNotification('Please fill in all required fields: Category, Title, and Amount.', 'warning');
        return;
    }
    
    const category = expenseCategories.find(c => c.id === formState.categoryId);
    if (!category) {
        addNotification('Selected category not found.', 'error');
        return;
    }

    addExpense({
        date: formState.date,
        categoryId: formState.categoryId,
        categoryName: category.name,
        title: formState.title,
        amount: parseFloat(formState.amount),
        paymentMethod: formState.paymentMethod,
        paidTo: formState.paidTo,
        notes: formState.notes,
        customFields: formState.customFields,
    });

    addNotification('Expense added successfully!', 'success');
    setCurrentPage('expenses_all');
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Add New Expense</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Record a new business expense.
        </p>
      </header>
      <form onSubmit={handleSubmit}>
        <Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="title" className="block text-sm font-medium">Expense Title <span className="text-danger-500">*</span></label>
                    <input type="text" name="title" id="title" value={formState.title} onChange={handleChange} className={inputStyles} required />
                </div>
                <div>
                    <label htmlFor="categoryId" className="block text-sm font-medium">Category <span className="text-danger-500">*</span></label>
                    <select name="categoryId" id="categoryId" value={formState.categoryId} onChange={handleChange} className={inputStyles} required>
                        <option value="">Select a category</option>
                        {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium">Amount <span className="text-danger-500">*</span></label>
                    <input type="number" step="0.01" name="amount" id="amount" value={formState.amount} onChange={handleChange} className={inputStyles} required />
                </div>
                <div>
                    <label htmlFor="date" className="block text-sm font-medium">Date</label>
                    <input type="date" name="date" id="date" value={formState.date} onChange={handleChange} className={inputStyles} />
                </div>
                 <div>
                    <label htmlFor="paymentMethod" className="block text-sm font-medium">Payment Method</label>
                    <select name="paymentMethod" id="paymentMethod" value={formState.paymentMethod} onChange={handleChange} className={inputStyles}>
                        <option value="Cash">Cash</option>
                        <option value="Bank">Bank</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Cheque">Cheque</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="paidTo" className="block text-sm font-medium">Paid To (Optional)</label>
                    <input type="text" name="paidTo" id="paidTo" value={formState.paidTo} onChange={handleChange} className={inputStyles} />
                </div>
                 <div className="md:col-span-2">
                    <label htmlFor="notes" className="block text-sm font-medium">Notes (Optional)</label>
                    <textarea name="notes" id="notes" value={formState.notes} onChange={handleChange} rows={3} className={inputStyles}></textarea>
                </div>
            </div>
            {expenseCustomFields.length > 0 && (
                <div className="pt-6 mt-6 border-t dark:border-slate-700">
                    <h3 className="text-lg font-medium mb-4">Additional Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {expenseCustomFields.map(field => (
                            <div key={field.id}>
                                <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                    {field.label} {field.isRequired && <span className="text-danger-500">*</span>}
                                </label>
                                {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!formState.customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </Card>
         <div className="mt-6 flex justify-end space-x-3">
            <button type="button" onClick={() => setCurrentPage('expenses_all')} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">
                Cancel
            </button>
            <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90">
                Save Expense
            </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewExpense;
