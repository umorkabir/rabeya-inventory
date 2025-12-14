

import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import { ExpenseCategory } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';
import { useLocalization } from '../../context/LocalizationContext';

const ExpenseCategories: React.FC = () => {
  const { expenseCategories, addExpenseCategory, updateExpenseCategory, deleteExpenseCategory } = useContext(DataContext);
  const { t } = useLocalization();
  const [inputValue, setInputValue] = useState('');
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<ExpenseCategory | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  const inputStyles = "block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";
  
  useEffect(() => {
    if (editingCategory) {
      setInputValue(editingCategory.name);
    } else {
      setInputValue('');
    }
  }, [editingCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setSaveStatus('saving');
    try {
      if (editingCategory) {
        updateExpenseCategory({ ...editingCategory, name: inputValue.trim() });
      } else {
        addExpenseCategory({ name: inputValue.trim() });
      }
      setSaveStatus('saved');
      handleCancelEdit();
    } catch {
      setSaveStatus('error');
    } finally {
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const handleEdit = (category: ExpenseCategory) => {
    setEditingCategory(category);
  };
  
  const handleDeleteClick = (category: ExpenseCategory) => {
    setCategoryToDelete(category);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (categoryToDelete) {
      deleteExpenseCategory(categoryToDelete.id);
      setIsConfirmOpen(false);
      setCategoryToDelete(null);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingCategory(null);
    setInputValue('');
  };

  const formNode = (
    <div>
      <label htmlFor="categoryName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        Category Name
      </label>
      <input
        type="text"
        id="categoryName"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className={`mt-1 ${inputStyles}`}
        placeholder="e.g., Utilities, Rent"
        required
      />
    </div>
  );

  const listNode = (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
            <tr>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Category Name</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {expenseCategories.map((category) => (
              <tr key={category.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{category.name}</td>
                <td className="p-4 text-center">
                  <div className="flex justify-center items-center space-x-2">
                    <button onClick={() => handleEdit(category)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1">
                       <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                    </button>
                    <button onClick={() => handleDeleteClick(category)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1">
                       <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></Icon>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  );

  return (
    <>
      <ManagementPageLayout
        title={t('expense_categories')}
        description="Manage categories for your expenses."
        formTitle={editingCategory ? 'Edit Category' : 'Add New Category'}
        formNode={formNode}
        listTitle="All Categories"
        listNode={listNode}
        saveStatus={saveStatus}
        isEditing={!!editingCategory}
        onFormSubmit={handleSubmit}
        onCancelEdit={handleCancelEdit}
      />
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={
          <p>
            Are you sure you want to delete the category "<strong>{categoryToDelete?.name}</strong>"?
          </p>
        }
      />
    </>
  );
};

export default ExpenseCategories;