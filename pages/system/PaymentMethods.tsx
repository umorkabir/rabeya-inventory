import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { PaymentMethodType } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';
import { useNotification } from '../../context/NotificationContext';
import { useLocalization } from '../../context/LocalizationContext';

const PaymentMethods: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const { addNotification } = useNotification();
  const { t } = useLocalization();
  const [inputValue, setInputValue] = useState('');
  const [editingMethod, setEditingMethod] = useState<PaymentMethodType | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [methodToDelete, setMethodToDelete] = useState<PaymentMethodType | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    if (editingMethod) {
      setInputValue(editingMethod.name);
    } else {
      setInputValue('');
    }
  }, [editingMethod]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setSaveStatus('saving');
    try {
        if (editingMethod) {
            const updatedMethods = settings.paymentMethods.map(m => m.id === editingMethod.id ? { ...m, name: inputValue.trim() } : m);
            updateSettings({ paymentMethods: updatedMethods });
        } else {
            const newMethod: PaymentMethodType = {
                id: `pm-${Date.now()}`,
                name: inputValue.trim()
            };
            updateSettings({ paymentMethods: [...settings.paymentMethods, newMethod] });
        }
        setSaveStatus('saved');
        handleCancelEdit();
    } catch {
        setSaveStatus('error');
    } finally {
        setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };
  
  const handleEdit = (method: PaymentMethodType) => {
    setEditingMethod(method);
  };
  
  const handleDeleteClick = (method: PaymentMethodType) => {
    if (['cash', 'card', 'mobile_money'].includes(method.id)) {
        addNotification('Default payment methods cannot be deleted.', 'warning');
        return;
    }
    setMethodToDelete(method);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (methodToDelete) {
      const updatedMethods = settings.paymentMethods.filter(m => m.id !== methodToDelete.id);
      updateSettings({ paymentMethods: updatedMethods });
      setIsConfirmOpen(false);
      setMethodToDelete(null);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingMethod(null);
    setInputValue('');
  }

  const formNode = (
    <div>
      <label htmlFor="methodName" className="block text-sm font-medium text-text-secondary">
        Payment Method Name
      </label>
      <input
        type="text"
        id="methodName"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="form-input"
        placeholder="e.g., Bank Transfer"
        required
      />
    </div>
  );

  const listNode = (
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Method Name</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {settings.paymentMethods.map((method) => (
              <tr key={method.id}>
                <td className="font-medium">{method.name}</td>
                <td className="text-center">
                  <div className="flex justify-center items-center space-x-2">
                    <button onClick={() => handleEdit(method)} className="btn btn-ghost !py-1 !px-2">
                       <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                    </button>
                    <button onClick={() => handleDeleteClick(method)} className="btn btn-ghost !text-danger hover:!bg-danger/10 !py-1 !px-2" disabled={['cash', 'card', 'mobile_money'].includes(method.id)}>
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
        title="Payment Methods"
        description="Manage the payment methods accepted at the POS."
        formTitle={editingMethod ? 'Edit Method' : t('add_new')}
        formNode={formNode}
        listTitle="All Payment Methods"
        listNode={listNode}
        saveStatus={saveStatus}
        isEditing={!!editingMethod}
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
            Are you sure you want to delete the payment method "<strong>{methodToDelete?.name}</strong>"?
          </p>
        }
        confirmButtonClassName="btn-danger"
      />
    </>
  );
};

export default PaymentMethods;