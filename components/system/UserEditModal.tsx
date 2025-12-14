import React, { useState, useContext, useEffect, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../Icon';
import { User, UserRole } from '../../types';

interface UserEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToEdit: User | null;
}

const UserEditModal: React.FC<UserEditModalProps> = ({ isOpen, onClose, userToEdit }) => {
  const { addUser, updateUser, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  
  const getInitialState = () => ({
    name: '',
    email: '',
    password: '',
    role: 'cashier' as UserRole,
    customFields: {} as Record<string, any>,
  });

  const [formState, setFormState] = useState(getInitialState());
  const [isSaving, setIsSaving] = useState(false);

  const userCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'User');
  }, [customFieldDefinitions]);

  useEffect(() => {
    if (isOpen) {
      if (userToEdit) {
        setFormState({
          name: userToEdit.name,
          email: userToEdit.email,
          password: '', // Don't show existing password
          role: userToEdit.role,
          customFields: userToEdit.customFields || {},
        });
      } else {
        setFormState(getInitialState());
      }
    }
  }, [isOpen, userToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleCustomFieldChange = (name: string, value: any) => {
    setFormState(prev => ({ ...prev, customFields: { ...prev.customFields, [name]: value } }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email) {
      addNotification('Name and email are required.', 'error');
      return;
    }
    if (!userToEdit && !formState.password) {
        addNotification('Password is required for a new user.', 'error');
        return;
    }

    setIsSaving(true);
    try {
      if (userToEdit) {
        const updatedData: Partial<User> = {
            name: formState.name,
            email: formState.email,
            role: formState.role,
            customFields: formState.customFields,
        };
        if(formState.password) {
            updatedData.password = formState.password;
        }
        await updateUser({ ...userToEdit, ...updatedData });
        addNotification(`User "${formState.name}" updated successfully.`, 'success');
      } else {
        await addUser({ ...formState, isActive: true });
        addNotification(`User "${formState.name}" created successfully.`, 'success');
      }
      onClose();
    } catch (error: any) {
      addNotification(`Failed to save user: ${error.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
      <div className="bg-card rounded-xl p-6 w-full max-w-2xl m-4 transform transition-all animate-fade-in-up max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <h2 className="text-xl font-bold">{userToEdit ? 'Edit User' : 'Add New User'}</h2>
          <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-2">
            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></Icon>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-2 -mr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium">Full Name <span className="text-danger">*</span></label><input type="text" name="name" value={formState.name} onChange={handleChange} required className="form-input" /></div>
                <div><label className="text-sm font-medium">Email <span className="text-danger">*</span></label><input type="email" name="email" value={formState.email} onChange={handleChange} required className="form-input" /></div>
                <div><label className="text-sm font-medium">Password {userToEdit ? '(leave blank to keep unchanged)' : <span className="text-danger">*</span>}</label><input type="password" name="password" value={formState.password} onChange={handleChange} className="form-input" /></div>
                <div><label className="text-sm font-medium">Role <span className="text-danger">*</span></label><select name="role" value={formState.role} onChange={handleChange} className="form-select"><option value="cashier">Cashier</option><option value="pharmacist">Pharmacist</option><option value="admin">Admin</option></select></div>
            </div>

            {userCustomFields.length > 0 && (
                <div className="pt-4 mt-4 border-t border-border">
                    <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userCustomFields.map(field => (
                            <div key={field.id}>
                                <label className="block text-sm font-medium">{field.label} {field.isRequired && <span className="text-danger">*</span>}</label>
                                {field.type === 'text' && <input type="text" value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                {field.type === 'number' && <input type="number" value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                {field.type === 'date' && <input type="date" value={formState.customFields[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                {field.type === 'boolean' && <input type="checkbox" checked={!!formState.customFields[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="form-checkbox mt-2" />}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </form>
         <div className="mt-8 flex justify-end space-x-3 flex-shrink-0">
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
            <button type="submit" onClick={handleSubmit} disabled={isSaving} className="btn btn-primary disabled:opacity-50">
                {isSaving ? 'Saving...' : 'Save User'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default UserEditModal;