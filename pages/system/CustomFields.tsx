import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import { CustomFieldDefinition } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';

const CustomFields: React.FC = () => {
  const { customFieldDefinitions, addCustomFieldDefinition, updateCustomFieldDefinition, deleteCustomFieldDefinition } = useContext(DataContext);

  const getInitialState = () => ({
    entity: 'Customer' as CustomFieldDefinition['entity'],
    name: '',
    label: '',
    type: 'text' as CustomFieldDefinition['type'],
    isRequired: false,
    showInTable: false,
  });

  const [formState, setFormState] = useState(getInitialState());
  const [editingField, setEditingField] = useState<CustomFieldDefinition | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<CustomFieldDefinition | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  const inputStyles = "block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";
  const checkboxStyles = "h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary";

  useEffect(() => {
    if (editingField) {
      setFormState({
        entity: editingField.entity,
        name: editingField.name,
        label: editingField.label,
        type: editingField.type,
        isRequired: editingField.isRequired,
        showInTable: editingField.showInTable,
      });
    } else {
      setFormState(getInitialState());
    }
  }, [editingField]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = (e.target as HTMLInputElement).checked;

    let finalValue = isCheckbox ? checked : value;

    // Auto-generate programmatic name from label
    if (name === 'label' && !editingField) {
        const progName = value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        setFormState(prev => ({ ...prev, name: progName, label: value }));
    } else {
        setFormState(prev => ({ ...prev, [name]: finalValue }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.label.trim()) {
        alert("Field Name and Label are required.");
        return;
    };
    
    setSaveStatus('saving');
    try {
        if (editingField) {
            await updateCustomFieldDefinition({ ...editingField, ...formState });
        } else {
            await addCustomFieldDefinition(formState);
        }
        setSaveStatus('saved');
        handleCancelEdit();
    } catch {
        setSaveStatus('error');
    } finally {
        setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };
  
  const handleEdit = (field: CustomFieldDefinition) => setEditingField(field);
  const handleDeleteClick = (field: CustomFieldDefinition) => { setFieldToDelete(field); setIsConfirmOpen(true); };
  const handleConfirmDelete = () => { if (fieldToDelete) { deleteCustomFieldDefinition(fieldToDelete.id); setIsConfirmOpen(false); setFieldToDelete(null); } };
  const handleCancelEdit = () => { setEditingField(null); };

  const formNode = (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Applies To</label>
        <select name="entity" value={formState.entity} onChange={handleInputChange} className={inputStyles} required>
            <option value="Customer">Customer</option>
            <option value="Product">Product</option>
            <option value="Sale">Sale</option>
            <option value="Supplier">Supplier</option>
            <option value="Purchase">Purchase</option>
            <option value="Expense">Expense</option>
            <option value="User">User</option>
        </select>
      </div>
       <div>
        <label className="block text-sm font-medium">Field Label</label>
        <input type="text" name="label" value={formState.label} onChange={handleInputChange} className={inputStyles} placeholder="e.g., Loyalty Card Number" required />
      </div>
       <div>
        <label className="block text-sm font-medium">Programmatic Name</label>
        <input type="text" name="name" value={formState.name} onChange={handleInputChange} className={`${inputStyles} bg-slate-100 dark:bg-slate-700`} placeholder="e.g., loyalty_card_number" required disabled={!!editingField}/>
        {!editingField && <p className="text-xs text-slate-500 mt-1">Auto-generated. Must be unique.</p>}
      </div>
      <div>
        <label className="block text-sm font-medium">Field Type</label>
        <select name="type" value={formState.type} onChange={handleInputChange} className={inputStyles} required>
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
            <option value="boolean">Yes/No</option>
        </select>
      </div>
      <div className="flex flex-col gap-2 pt-2">
        <label className="flex items-center space-x-2"><input type="checkbox" name="isRequired" checked={formState.isRequired} onChange={handleInputChange} className={checkboxStyles} /> <span>Required Field</span></label>
        <label className="flex items-center space-x-2"><input type="checkbox" name="showInTable" checked={formState.showInTable} onChange={handleInputChange} className={checkboxStyles} /> <span>Show in List View</span></label>
      </div>
    </div>
  );

  const listNode = (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
            <tr>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Label</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Applies To</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Type</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {customFieldDefinitions.map((field) => (
              <tr key={field.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{field.label}</td>
                <td className="p-4 text-sm text-slate-700 dark:text-slate-300">{field.entity}</td>
                <td className="p-4 text-sm capitalize text-slate-700 dark:text-slate-300">{field.type}</td>
                <td className="p-4 text-center">
                  <div className="flex justify-center items-center space-x-2">
                    <button onClick={() => handleEdit(field)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1">
                        <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                    </button>
                    <button onClick={() => handleDeleteClick(field)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1">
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
        title=""
        description=""
        formTitle={editingField ? 'Edit Field' : 'Add New Field'}
        formNode={formNode}
        listTitle="Defined Fields"
        listNode={listNode}
        saveStatus={saveStatus}
        isEditing={!!editingField}
        onFormSubmit={handleSubmit}
        onCancelEdit={handleCancelEdit}
      />
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={<p>Are you sure you want to delete the field "<strong>{fieldToDelete?.label}</strong>"? This action cannot be undone and may result in data loss for this field.</p>}
      />
    </>
  );
};

export default CustomFields;