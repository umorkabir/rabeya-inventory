import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../Icon';
import { useLocalization } from '../../context/LocalizationContext';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCustomerCreated: (customerId: string) => void;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ isOpen, onClose, onCustomerCreated }) => {
  const { addCustomer, customerGroups } = useContext(DataContext);
  const { addNotification } = useNotification();
  const { t } = useLocalization();
  
  const initialState = {
    name: '',
    phone: '',
    email: '',
    groupId: customerGroups[0]?.id || '',
  };

  const [formState, setFormState] = useState(initialState);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.phone) {
        addNotification('Customer name and phone are required.', 'error');
        return;
    }
    setIsSaving(true);
    try {
        const newCustomer = await addCustomer({
            ...formState,
            businessName: '',
            taxNumber: '',
            payTerm: '',
            address: '',
            joinDate: new Date().toISOString(),
            openingBalance: 0,
            creditLimit: 0,
            loyaltyPoints: 0,
        });
        addNotification(`Customer "${newCustomer.name}" created successfully.`, 'success');
        onCustomerCreated(newCustomer.id);
        setFormState(initialState); // Reset for next time
        onClose();
    } catch (error) {
        addNotification('Failed to create customer.', 'error');
    } finally {
        setIsSaving(false);
    }
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
      <div className="bg-card rounded-xl shadow-2xl p-6 w-full max-w-lg m-4 transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-text-primary">{t('add_new_customer_title')}</h2>
          <button onClick={onClose} aria-label="Close" className="text-text-secondary hover:text-text-primary">
            <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="text-sm font-medium">{t('full_name')} <span className="text-danger">*</span></label>
                <input type="text" name="name" id="name" value={formState.name} onChange={handleChange} required className="form-input" />
            </div>
            <div>
                <label htmlFor="phone" className="text-sm font-medium">{t('phone_number')} <span className="text-danger">*</span></label>
                <input type="tel" name="phone" id="phone" value={formState.phone} onChange={handleChange} required className="form-input" />
            </div>
            <div>
                <label htmlFor="email" className="text-sm font-medium">{t('email_address')}</label>
                <input type="email" name="email" id="email" value={formState.email} onChange={handleChange} className="form-input" />
            </div>
            <div className="mt-8 flex justify-end space-x-3">
                <button type="button" onClick={onClose} className="btn btn-secondary">{t('cancel')}</button>
                <button type="submit" disabled={isSaving} className="btn btn-primary">
                    {isSaving ? t('saving') : t('save_customer')}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomerModal;