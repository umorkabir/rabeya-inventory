import React, { useState, useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import { useNotification } from '../../../context/NotificationContext';
import { useLocalization } from '../../../context/LocalizationContext';
import Icon from '../../../components/Icon';
import { CompoundingFormula } from '../../../types';

interface FormulaCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Ingredient = { name: string; quantity: number; unit: 'mg' | 'g' | 'mL' | 'qs'; key: number };

const FormulaCreateModal: React.FC<FormulaCreateModalProps> = ({ isOpen, onClose }) => {
    const { addCompoundingFormula } = useContext(DataContext);
    const { addNotification } = useNotification();
    const { t } = useLocalization();
    
    const getInitialState = () => ({
        name: '',
        instructions: '',
        ingredients: [{ key: Date.now(), name: '', quantity: 0, unit: 'g' as const }]
    });

    const [formState, setFormState] = useState(getInitialState());
    const [isSaving, setIsSaving] = useState(false);

    const handleIngredientChange = (key: number, field: keyof Ingredient, value: string | number) => {
        setFormState(prev => ({
            ...prev,
            ingredients: prev.ingredients.map(ing => 
                ing.key === key ? { ...ing, [field]: value } : ing
            )
        }));
    };

    const addIngredient = () => {
        setFormState(prev => ({
            ...prev,
            ingredients: [...prev.ingredients, { key: Date.now(), name: '', quantity: 0, unit: 'g' as const }]
        }));
    };
    
    const removeIngredient = (key: number) => {
        if (formState.ingredients.length > 1) {
            setFormState(prev => ({
                ...prev,
                ingredients: prev.ingredients.filter(ing => ing.key !== key)
            }));
        }
    };
    
    const handleSubmit = () => {
        if (!formState.name.trim() || formState.ingredients.some(i => !i.name.trim())) {
            addNotification('Formula Name and all Ingredient Names are required.', 'error');
            return;
        }

        setIsSaving(true);
        const newFormula: Omit<CompoundingFormula, 'id'> = {
            name: formState.name,
            instructions: formState.instructions,
            ingredients: formState.ingredients.map(({ key, ...rest }) => rest),
        };
        
        addCompoundingFormula(newFormula);
        addNotification('New compounding formula saved successfully.', 'success');
        setIsSaving(false);
        onClose();
        setFormState(getInitialState());
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
            <div className="card w-full max-w-2xl m-4 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-border flex-shrink-0">
                    <h2 className="text-xl font-bold">{t('new_formula')}</h2>
                    <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-1"><Icon className="w-5 h-5">X</Icon></button>
                </div>
                <div className="space-y-4 overflow-y-auto pr-2 -mr-4">
                    <div>
                        <label className="text-sm font-medium">{t('formula_name')}</label>
                        <input type="text" value={formState.name} onChange={e => setFormState(p => ({...p, name: e.target.value}))} className="form-input" required/>
                    </div>
                    <div>
                        <label className="text-sm font-medium">{t('instructions')}</label>
                        <textarea value={formState.instructions} onChange={e => setFormState(p => ({...p, instructions: e.target.value}))} className="form-textarea" rows={4}/>
                    </div>
                    <h3 className="text-lg font-semibold pt-4 border-t border-border">{t('ingredients')}</h3>
                    <div className="space-y-2">
                        {formState.ingredients.map(ing => (
                            <div key={ing.key} className="grid grid-cols-12 gap-2 items-center">
                                <input type="text" placeholder="Ingredient Name" value={ing.name} onChange={e => handleIngredientChange(ing.key, 'name', e.target.value)} className="form-input col-span-6" />
                                <input type="number" placeholder="Qty" value={ing.quantity || ''} onChange={e => handleIngredientChange(ing.key, 'quantity', Number(e.target.value))} className="form-input col-span-3" />
                                <select value={ing.unit} onChange={e => handleIngredientChange(ing.key, 'unit', e.target.value)} className="form-select col-span-2">
                                    <option value="g">g</option>
                                    <option value="mg">mg</option>
                                    <option value="mL">mL</option>
                                    <option value="qs">qs</option>
                                </select>
                                <button onClick={() => removeIngredient(ing.key)} className="btn btn-ghost !text-danger !p-1 col-span-1"><Icon className="w-4 h-4">X</Icon></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={addIngredient} className="btn btn-secondary !text-sm">{t('add_ingredient')}</button>
                </div>
                <div className="mt-6 flex justify-end gap-3 flex-shrink-0 border-t border-border pt-4">
                    <button onClick={onClose} className="btn btn-secondary">{t('cancel')}</button>
                    <button onClick={handleSubmit} disabled={isSaving} className="btn btn-primary">{isSaving ? t('saving') : t('save_formula')}</button>
                </div>
            </div>
        </div>
    );
};

export default FormulaCreateModal;