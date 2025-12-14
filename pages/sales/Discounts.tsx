import React, { useState, useContext, useEffect } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Discount } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';


const Discounts: React.FC = () => {
  const { discounts, addDiscount, updateDiscount, deleteDiscount } = useContext(DataContext);
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null);
  const [formState, setFormState] = useState({ code: '', percentage: '10' });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [discountToDelete, setDiscountToDelete] = useState<Discount | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const inputStyles = "block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  useEffect(() => {
    if (editingDiscount) {
      setFormState({
        code: editingDiscount.code,
        percentage: String(editingDiscount.percentage),
      });
    } else {
      setFormState({ code: '', percentage: '10' });
    }
  }, [editingDiscount]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  const handleEdit = (discount: Discount) => {
    setEditingDiscount(discount);
  };
  
  const handleCancelEdit = () => {
    setEditingDiscount(null);
  };

  const handleDeleteClick = (discount: Discount) => {
    setDiscountToDelete(discount);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (discountToDelete) {
      deleteDiscount(discountToDelete.id);
      setIsConfirmOpen(false);
      setDiscountToDelete(null);
    }
  };

  const handleToggleActive = (discount: Discount) => {
    updateDiscount({ ...discount, isActive: !discount.isActive });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.code.trim()) return;

    setSaveStatus('saving');
    try {
        if (editingDiscount) {
            updateDiscount({ ...editingDiscount, code: formState.code, percentage: parseInt(formState.percentage) });
        } else {
            addDiscount({ code: formState.code.trim().toUpperCase(), percentage: parseInt(formState.percentage), isActive: true });
        }
        setSaveStatus('saved');
        handleCancelEdit();
    } catch (e) {
        setSaveStatus('error');
    } finally {
        setTimeout(() => setSaveStatus('idle'), 2000);
    }
  }

  const formNode = (
    <form onSubmit={e => e.preventDefault()} className="space-y-4">
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Discount Code</label>
        <input
          type="text"
          name="code"
          id="code"
          value={formState.code}
          onChange={handleInputChange}
          className={`mt-1 ${inputStyles}`}
          placeholder="e.g., SAVE10"
          required
        />
      </div>
      <div>
        <label htmlFor="percentage" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Percentage (%)</label>
        <input
          type="number"
          name="percentage"
          id="percentage"
          min="1"
          max="100"
          value={formState.percentage}
          onChange={handleInputChange}
          className={`mt-1 ${inputStyles}`}
          required
        />
      </div>
    </form>
  );

  const listNode = (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
          <tr>
            <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300">Code</th>
            <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300 text-center">Percentage</th>
            <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300 text-center">Active</th>
            <th className="p-4 font-semibold text-sm uppercase text-slate-600 dark:text-slate-300 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {discounts.map((d) => (
            <tr key={d.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
              <td className="p-4 font-mono text-sm font-semibold text-slate-900 dark:text-slate-200">{d.code}</td>
              <td className="p-4 text-center font-medium text-slate-800 dark:text-slate-300">{d.percentage}%</td>
              <td className="p-4 text-center">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={d.isActive} onChange={() => handleToggleActive(d)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 dark:peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary"></div>
                  </label>
              </td>
              <td className="p-4 text-center">
                <div className="flex justify-center items-center space-x-2">
                  <button onClick={() => handleEdit(d)} className="text-blue-500 hover:text-blue-700 p-1">
                     <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                  </button>
                  <button onClick={() => handleDeleteClick(d)} className="text-red-500 hover:text-red-700 p-1">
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
        title="Discounts"
        description="Create and manage discount codes for sales."
        formTitle={editingDiscount ? 'Edit Discount' : 'Add New Discount'}
        formNode={formNode}
        listTitle="All Discounts"
        listNode={listNode}
        saveStatus={saveStatus}
        isEditing={!!editingDiscount}
        onFormSubmit={handleSubmit}
        onCancelEdit={handleCancelEdit}
      />
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={<p>Are you sure you want to delete the discount "<strong>{discountToDelete?.code}</strong>"?</p>}
      />
    </>
  );
};

export default Discounts;
