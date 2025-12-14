

import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import { Unit } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';
import { useLocalization } from '../../context/LocalizationContext';

const Units: React.FC = () => {
  const { units, addUnit, updateUnit, deleteUnit } = useContext(DataContext);
  const { t } = useLocalization();
  const [inputValue, setInputValue] = useState('');
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [unitToDelete, setUnitToDelete] = useState<Unit | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    if (editingUnit) {
      setInputValue(editingUnit.name);
    } else {
      setInputValue('');
    }
  }, [editingUnit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setSaveStatus('saving');
    try {
        if (editingUnit) {
            updateUnit({ ...editingUnit, name: inputValue.trim() });
        } else {
            addUnit({ name: inputValue.trim() });
        }
        setSaveStatus('saved');
        handleCancelEdit();
    } catch {
        setSaveStatus('error');
    } finally {
        setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit);
  };
  
  const handleDeleteClick = (unit: Unit) => {
    setUnitToDelete(unit);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (unitToDelete) {
      deleteUnit(unitToDelete.id);
      setIsConfirmOpen(false);
      setUnitToDelete(null);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingUnit(null);
    setInputValue('');
  };
  
  const formNode = (
     <div>
        <label htmlFor="unitName" className="block text-sm font-medium text-text-secondary">
            Unit Name
        </label>
        <input
            type="text"
            id="unitName"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="form-input"
            placeholder="e.g., pcs, bottle"
            required
        />
        </div>
  );

  const listNode = (
     <div className="overflow-x-auto">
        <table>
            <thead>
            <tr>
                <th>Unit Name</th>
                <th className="text-center">Actions</th>
            </tr>
            </thead>
            <tbody>
            {units.map((unit) => (
                <tr key={unit.id}>
                <td className="font-medium">{unit.name}</td>
                <td className="text-center">
                    <div className="flex justify-center items-center space-x-2">
                    <button onClick={() => handleEdit(unit)} className="btn btn-ghost !py-1 !px-2">
                        <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                    </button>
                    <button onClick={() => handleDeleteClick(unit)} className="btn btn-ghost !text-danger hover:!bg-danger/10 !py-1 !px-2">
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
          title={t('units')}
          description="Manage the units of measurement for your products."
          formTitle={editingUnit ? 'Edit Unit' : 'Add New Unit'}
          formNode={formNode}
          listTitle="All Units"
          listNode={listNode}
          saveStatus={saveStatus}
          isEditing={!!editingUnit}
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
            Are you sure you want to delete the unit "<strong>{unitToDelete?.name}</strong>"?
          </p>
        }
        confirmButtonClassName="btn-danger"
      />
    </>
  );
};

export default Units;