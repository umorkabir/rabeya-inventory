import React, { useState, useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { useLocalization } from '../../../context/LocalizationContext';
import Icon from '../../../components/Icon';
import { ClinicalIntervention } from '../../../types';

interface InterventionCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InterventionCreateModal: React.FC<InterventionCreateModalProps> = ({ isOpen, onClose }) => {
    const { customers, users, addClinicalIntervention } = useContext(DataContext);
    const { user } = useAuth();
    const { addNotification } = useNotification();
    const { t } = useLocalization();
    
    const pharmacists = users.filter(u => u.role === 'pharmacist' || u.role === 'admin');

    const getInitialState = () => ({
        customerId: customers[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        problem: '',
        actionTaken: '',
        outcome: '',
        pharmacistId: user?.id || pharmacists[0]?.id || '',
    });

    const [formState, setFormState] = useState(getInitialState());
    const [isSaving, setIsSaving] = useState(false);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = () => {
        const customer = customers.find(c => c.id === formState.customerId);
        const pharmacist = users.find(u => u.id === formState.pharmacistId);
        
        if (!customer || !pharmacist || !formState.problem || !formState.actionTaken) {
            addNotification('Please fill all required fields.', 'error');
            return;
        }

        setIsSaving(true);
        const newIntervention: Omit<ClinicalIntervention, 'id'> = {
            ...formState,
            customerName: customer.name,
            pharmacistName: pharmacist.name,
        };
        
        addClinicalIntervention(newIntervention);
        addNotification('New intervention logged successfully.', 'success');
        setIsSaving(false);
        onClose();
        setFormState(getInitialState());
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
            <div className="card w-full max-w-2xl m-4 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-border flex-shrink-0">
                    <h2 className="text-xl font-bold">{t('log_intervention')}</h2>
                    <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-1"><Icon className="w-5 h-5">X</Icon></button>
                </div>
                <div className="space-y-4 overflow-y-auto pr-2 -mr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Customer</label>
                            <select name="customerId" value={formState.customerId} onChange={handleChange} className="form-select" required>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="text-sm font-medium">{t('pharmacist')}</label>
                            <select name="pharmacistId" value={formState.pharmacistId} onChange={handleChange} className="form-select" required>
                                {pharmacists.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium">{t('problem_identified')}</label>
                        <textarea name="problem" value={formState.problem} onChange={handleChange} className="form-textarea" rows={3} required />
                    </div>
                    <div>
                        <label className="text-sm font-medium">{t('action_taken')}</label>
                        <textarea name="actionTaken" value={formState.actionTaken} onChange={handleChange} className="form-textarea" rows={3} required />
                    </div>
                    <div>
                        <label className="text-sm font-medium">{t('outcome')}</label>
                        <textarea name="outcome" value={formState.outcome} onChange={handleChange} className="form-textarea" rows={3} />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 flex-shrink-0 border-t border-border pt-4">
                    <button onClick={onClose} className="btn btn-secondary">{t('cancel')}</button>
                    <button onClick={handleSubmit} disabled={isSaving} className="btn btn-primary">{isSaving ? t('saving') : t('save_intervention')}</button>
                </div>
            </div>
        </div>
    );
};

export default InterventionCreateModal;