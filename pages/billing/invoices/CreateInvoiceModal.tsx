import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../../context/DataContext';
import { useNotification } from '../../../context/NotificationContext';
import { useSettings } from '../../../context/SettingsContext';
import { useLocalization } from '../../../context/LocalizationContext';
import { Invoice, InvoiceLineItem } from '../../../types';
import Icon from '../../../components/Icon';
import { formatCurrency } from '../../../utils/formatting';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LineItem = Omit<InvoiceLineItem, 'total'> & { key: number };

const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({ isOpen, onClose }) => {
    const { institutionalClients, addInvoice } = useContext(DataContext);
    const { settings } = useSettings();
    const { addNotification } = useNotification();
    const { t } = useLocalization();
    
    const getInitialState = () => ({
        clientId: institutionalClients[0]?.id || '',
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        lineItems: [{ key: Date.now(), description: '', quantity: 1, unitPrice: 0 }] as LineItem[],
        status: 'Draft' as Invoice['status'],
    });

    const [formState, setFormState] = useState(getInitialState());
    const [isSaving, setIsSaving] = useState(false);

    const subtotal = useMemo(() => {
        return formState.lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    }, [formState.lineItems]);
    const tax = subtotal * (settings.taxRate / 100);
    const total = subtotal + tax;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleLineItemChange = (key: number, field: keyof Omit<LineItem, 'key'>, value: string | number) => {
        setFormState(prev => ({
            ...prev,
            lineItems: prev.lineItems.map(item => 
                item.key === key ? { ...item, [field]: value } : item
            )
        }));
    };

    const addLineItem = () => {
        setFormState(prev => ({
            ...prev,
            lineItems: [...prev.lineItems, { key: Date.now(), description: '', quantity: 1, unitPrice: 0 }]
        }));
    };
    
    const removeLineItem = (key: number) => {
        if (formState.lineItems.length > 1) {
            setFormState(prev => ({
                ...prev,
                lineItems: prev.lineItems.filter(item => item.key !== key)
            }));
        }
    };

    const handleSubmit = (status: Invoice['status']) => {
        const client = institutionalClients.find(c => c.id === formState.clientId);
        if (!client) {
            addNotification('Please select a valid client.', 'error');
            return;
        }
        if (formState.lineItems.some(item => !item.description || item.quantity <= 0 || item.unitPrice < 0)) {
            addNotification('Please ensure all line items have a description, positive quantity, and valid price.', 'error');
            return;
        }

        setIsSaving(true);
        const newInvoice: Omit<Invoice, 'id'> = {
            invoiceNumber: `INV-${Date.now()}`,
            clientId: formState.clientId,
            clientName: client.name,
            invoiceDate: formState.invoiceDate,
            dueDate: formState.dueDate,
            lineItems: formState.lineItems.map(({ key, ...rest}) => ({...rest, total: rest.quantity * rest.unitPrice })),
            subtotal,
            tax,
            total,
            amountPaid: 0,
            status,
        };
        
        addInvoice(newInvoice);
        addNotification(`Invoice successfully saved as ${status}.`, 'success');
        setIsSaving(false);
        onClose();
        setFormState(getInitialState());
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
            <div className="card w-full max-w-3xl m-4 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-border flex-shrink-0">
                    <h2 className="text-xl font-bold">{t('new_invoice')}</h2>
                    <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-1"><Icon className="w-5 h-5">X</Icon></button>
                </div>

                <div className="space-y-4 overflow-y-auto pr-2 -mr-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="text-sm font-medium">Client</label>
                            <select name="clientId" value={formState.clientId} onChange={handleInputChange} className="form-select">
                                {institutionalClients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-sm font-medium">Invoice Date</label><input type="date" name="invoiceDate" value={formState.invoiceDate} onChange={handleInputChange} className="form-input" /></div>
                        <div><label className="text-sm font-medium">Due Date</label><input type="date" name="dueDate" value={formState.dueDate} onChange={handleInputChange} className="form-input" /></div>
                    </div>
                    
                    <h3 className="text-lg font-semibold pt-4 border-t border-border">{t('line_items')}</h3>
                    <div className="space-y-2">
                        {formState.lineItems.map(item => (
                            <div key={item.key} className="grid grid-cols-12 gap-2 items-center">
                                <input type="text" placeholder="Description" value={item.description} onChange={e => handleLineItemChange(item.key, 'description', e.target.value)} className="form-input col-span-6" />
                                <input type="number" placeholder="Qty" value={item.quantity} onChange={e => handleLineItemChange(item.key, 'quantity', Number(e.target.value))} className="form-input col-span-2" />
                                <input type="number" placeholder="Unit Price" value={item.unitPrice} onChange={e => handleLineItemChange(item.key, 'unitPrice', Number(e.target.value))} className="form-input col-span-2" />
                                <span className="col-span-1 text-right font-medium text-sm">{formatCurrency(item.quantity * item.unitPrice, settings)}</span>
                                <button onClick={() => removeLineItem(item.key)} className="btn btn-ghost !text-danger !p-1 col-span-1"><Icon className="w-4 h-4">X</Icon></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={addLineItem} className="btn btn-secondary !text-sm">{t('add_line_item')}</button>
                </div>
                
                <div className="mt-6 pt-4 border-t border-border flex-shrink-0">
                    <div className="grid grid-cols-2 gap-4">
                        <div> {/* Spacer */} </div>
                        <div className="text-sm space-y-1">
                            <div className="flex justify-between"><span>{t('subtotal')}:</span><span>{formatCurrency(subtotal, settings)}</span></div>
                            <div className="flex justify-between"><span>Tax ({settings.taxRate}%):</span><span>{formatCurrency(tax, settings)}</span></div>
                            <div className="flex justify-between font-bold text-lg"><span>{t('total')}:</span><span>{formatCurrency(total, settings)}</span></div>
                        </div>
                    </div>
                     <div className="mt-6 flex justify-end gap-3">
                        <button onClick={() => handleSubmit('Draft')} disabled={isSaving} className="btn btn-secondary">{t('save_as_draft')}</button>
                        <button onClick={() => handleSubmit('Sent')} disabled={isSaving} className="btn btn-primary">{isSaving ? t('saving') : t('save_and_send')}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateInvoiceModal;
