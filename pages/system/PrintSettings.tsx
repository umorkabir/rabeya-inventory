import React, { useState } from 'react';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { Settings } from '../../types';
import { useNotification } from '../../context/NotificationContext';

const PrintSettings: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const [formState, setFormState] = useState<Settings>(settings);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checked = (e.target as HTMLInputElement).checked;

        setFormState(prev => ({
            ...prev,
            [name]: isCheckbox ? checked : value
        }));
    };
    
    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({
            ...prev,
            [name]: Number(value)
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        updateSettings(formState);
        addNotification('Print settings saved successfully.', 'success');
    };

    return (
        <form onSubmit={handleSave} className="space-y-6 max-w-4xl mx-auto">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Print Settings</h1>
                    <p className="mt-1 text-text-secondary">Customize the layout and content of your printed receipts.</p>
                </div>
                 <button type="submit" className="btn btn-primary">
                    Save Settings
                </button>
            </header>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">Paper & Font</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium">Paper Width (mm)</label>
                        <select name="paperWidth" value={formState.paperWidth} onChange={handleNumberChange} className="form-select">
                            <option value={80}>80mm (Standard Thermal)</option>
                            <option value={58}>58mm (Small Thermal)</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-medium">Font Size (px)</label>
                        <input type="number" name="fontSize" value={formState.fontSize} onChange={handleNumberChange} className="form-input" />
                    </div>
                </div>
            </Card>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">Receipt Content</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showLogo" checked={formState.showLogo} onChange={handleInputChange} className="form-checkbox" /> <span>Show Logo</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showAddress" checked={formState.showAddress} onChange={handleInputChange} className="form-checkbox" /> <span>Show Address</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showPhoneEmail" checked={formState.showPhoneEmail} onChange={handleInputChange} className="form-checkbox" /> <span>Show Phone/Email</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showInvoiceId" checked={formState.showInvoiceId} onChange={handleInputChange} className="form-checkbox" /> <span>Show Invoice ID</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showDateTime" checked={formState.showDateTime} onChange={handleInputChange} className="form-checkbox" /> <span>Show Date & Time</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showCustomerName" checked={formState.showCustomerName} onChange={handleInputChange} className="form-checkbox" /> <span>Show Customer Name</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showSoldBy" checked={formState.showSoldBy} onChange={handleInputChange} className="form-checkbox" /> <span>Show Sales Person</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showDiscountDetails" checked={formState.showDiscountDetails} onChange={handleInputChange} className="form-checkbox" /> <span>Show Discount</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showTaxOnReceipt" checked={formState.showTaxOnReceipt} onChange={handleInputChange} className="form-checkbox" /> <span>Show Tax</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showPaymentMethod" checked={formState.showPaymentMethod} onChange={handleInputChange} className="form-checkbox" /> <span>Show Payment Details</span></label>
                    <label className="flex items-center space-x-2 p-2 rounded-md"><input type="checkbox" name="showBarcode" checked={formState.showBarcode} onChange={handleInputChange} className="form-checkbox" /> <span>Show Barcode</span></label>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div><label className="text-sm font-medium">Receipt Header Text</label><input type="text" name="receiptHeader" value={formState.receiptHeader} onChange={handleInputChange} className="form-input" placeholder="e.g., TAX INVOICE"/></div>
                    <div><label className="text-sm font-medium">Receipt Footer Text</label><input type="text" name="receiptFooter" value={formState.receiptFooter} onChange={handleInputChange} className="form-input" placeholder="e.g., Thank you!"/></div>
                </div>
            </Card>
        </form>
    );
};

export default PrintSettings;