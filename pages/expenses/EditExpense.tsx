import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, Expense } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

interface EditExpenseProps {
  setCurrentPage: (page: Page) => void;
  expenseId: string | null;
}

const EditExpense: React.FC<EditExpenseProps> = ({ setCurrentPage, expenseId }) => {
  const { expenses, expenseCategories, updateExpense, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  const [expense, setExpense] = useState<Expense | null>(null);
  const inputStyles = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  const expenseCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Expense');
  }, [customFieldDefinitions]);

  useEffect(() => {
    if (expenseId) {
      const expenseToEdit = expenses.find(e => e.id === expenseId);
      if (expenseToEdit && !expenseToEdit.customFields) {
          expenseToEdit.customFields = {};
      }
      setExpense(expenseToEdit || null);
    }
  }, [expenseId, expenses]);

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expense) return;
    try {
        updateExpense(expense);
        addNotification('Expense changes saved.', 'success');
    } catch (err) {
        addNotification('Error saving expense.', 'error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!expense) return;
    const { name, value } = e.target;
    setExpense(prev => prev ? { ...prev, [name]: name === 'amount' ? parseFloat(value) : value } : null);
  };
  
  const handleCustomFieldChange = (name: string, value: any) => {
    if (!expense) return;
    setExpense(prev => {
        if (!prev) return null;
        return { ...prev, customFields: { ...(prev.customFields || {}), [name]: value } };
    });
  };

  if (!expense) {
    return (
        <div className="text-center py-8">
            <p className="dark:text-slate-300">Loading expense data...</p>
            <button onClick={() => setCurrentPage('expenses_all')} className="mt-4 text-primary hover:underline">Go to All Expenses</button>
        </div>
    );
  }

  return (
    <div className="space-y-6">
        <form onSubmit={handleSaveChanges}>
            <header className="flex items-center justify-between">
                <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Edit Expense</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    Editing details for "{expense.title}".
                </p>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={() => setCurrentPage('expenses_all')} className="bg-slate-200 text-slate-800 font-bold py-2 px-4 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">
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
                        <label htmlFor="title" className="block text-sm font-medium">Expense Title <span className="text-red-500">*</span></label>
                        <input type="text" name="title" id="title" value={expense.title} onChange={handleChange} className={inputStyles} required />
                    </div>
                    <div>
                        <label htmlFor="categoryId" className="block text-sm font-medium">Category <span className="text-red-500">*</span></label>
                        <select name="categoryId" id="categoryId" value={expense.categoryId} onChange={handleChange} className={inputStyles} required>
                            {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium">Amount <span className="text-red-500">*</span></label>
                        <input type="number" step="0.01" name="amount" id="amount" value={expense.amount} onChange={handleChange} className={inputStyles} required />
                    </div>
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium">Date</label>
                        <input type="date" name="date" id="date" value={new Date(expense.date).toISOString().split('T')[0]} onChange={handleChange} className={inputStyles} />
                    </div>
                    <div>
                        <label htmlFor="paymentMethod" className="block text-sm font-medium">Payment Method</label>
                        <select name="paymentMethod" id="paymentMethod" value={expense.paymentMethod} onChange={handleChange} className={inputStyles}>
                            <option>Cash</option>
                            <option>Bank</option>
                            <option>Mobile</option>
                            <option>Cheque</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="paidTo" className="block text-sm font-medium">Paid To (Optional)</label>
                        <input type="text" name="paidTo" id="paidTo" value={expense.paidTo || ''} onChange={handleChange} className={inputStyles} />
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="notes" className="block text-sm font-medium">Notes (Optional)</label>
                        <textarea name="notes" id="notes" value={expense.notes || ''} onChange={handleChange} rows={3} className={inputStyles}></textarea>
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
                                    {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={expense.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={expense.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={expense.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className={inputStyles} required={field.isRequired} />}
                                    {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!expense.customFields?.[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="mt-2 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />}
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

export default EditExpense;
