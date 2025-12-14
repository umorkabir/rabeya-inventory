import React, { useState, useRef } from 'react';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { Settings } from '../../types';
import { useNotification } from '../../context/NotificationContext';
import { useLocalization } from '../../context/LocalizationContext';
import Icon from '../../components/Icon';

const GeneralSettings: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { addNotification } = useNotification();
    const { t } = useLocalization();
    const [formState, setFormState] = useState<Settings>(settings);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checked = (e.target as HTMLInputElement).checked;

        let finalValue: string | number | boolean = value;
        if (isCheckbox) {
            finalValue = checked;
        } else if (['taxRate', 'lowStockThreshold', 'loyaltyPointsPerDollar', 'loyaltyPointValue'].includes(name)) {
            finalValue = Number(value);
        }

        setFormState(prev => ({
            ...prev,
            [name]: finalValue
        }));
    };
    
    const handleFileChange = (file: File | null) => {
        if (file) {
            if (!file.type.startsWith('image/')) {
                addNotification('Please upload a valid image file.', 'error');
                return;
            }
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                addNotification('Image must be smaller than 2MB.', 'error');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                setFormState(prev => ({ ...prev, logoUrl: e.target?.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        updateSettings(formState);
        addNotification('General settings saved successfully.', 'success');
    };

    return (
        <form onSubmit={handleSave} className="space-y-6">
            <div className="flex justify-end">
                <button type="submit" className="btn btn-primary">
                    {t('save_changes')}
                </button>
            </div>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b border-border pb-4">{t('branding_personalization')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1">
                        <label className="text-sm font-medium">{t('logo_url')}</label>
                        <div 
                            className={`mt-1 p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragOver ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}
                            onClick={() => fileInputRef.current?.click()}
                            onDrop={handleDrop}
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true); }}
                            onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); }}
                        >
                            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
                            {formState.logoUrl ? (
                                <div className="relative group">
                                    <img src={formState.logoUrl} alt="Logo Preview" className="max-h-24 mx-auto rounded-md" />
                                    <div className="absolute inset-0 bg-black/50 rounded-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                        Change
                                    </div>
                                </div>
                            ) : (
                                <div className="text-text-secondary">
                                    <Icon className="w-10 h-10 mx-auto"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg></Icon>
                                    <p className="mt-1 text-sm">{t('upload_logo')}</p>
                                    <p className="text-xs">{t('drag_drop_logo')}</p>
                                </div>
                            )}
                        </div>
                        {formState.logoUrl && formState.logoUrl !== '/logo.png' && (
                            <button type="button" onClick={() => setFormState(p => ({...p, logoUrl: '/logo.png'}))} className="text-xs text-danger hover:underline mt-2">
                                {t('remove_image')}
                            </button>
                        )}
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div>
                            <label className="text-sm font-medium">Pharmacy Name</label>
                            <input name="pharmacyName" value={formState.pharmacyName} onChange={handleInputChange} className="form-input" />
                        </div>
                        <div>
                            <label className="text-sm font-medium">{t('pharmacy_bio')}</label>
                            <textarea name="pharmacyBio" value={formState.pharmacyBio} onChange={handleInputChange} className="form-textarea" rows={4} />
                        </div>
                    </div>
                </div>
            </Card>
                
            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b border-border pb-4">Pharmacy Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium">Phone</label>
                        <input name="phone" value={formState.phone} onChange={handleInputChange} className="form-input" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Email</label>
                        <input type="email" name="email" value={formState.email} onChange={handleInputChange} className="form-input" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Website</label>
                        <input type="text" name="website" value={formState.website} onChange={handleInputChange} className="form-input" />
                    </div>
                     <div>
                        <label className="text-sm font-medium">Tax ID / Business Number</label>
                        <input name="taxId" value={formState.taxId || ''} onChange={handleInputChange} className="form-input" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium">Address</label>
                        <input name="address" value={formState.address} onChange={handleInputChange} className="form-input" />
                    </div>
                </div>
            </Card>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b border-border pb-4">Localization & Tax</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="text-sm font-medium">Currency Symbol</label>
                        <input name="currencySymbol" value={formState.currencySymbol} onChange={handleInputChange} className="form-input" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Symbol Position</label>
                        <select name="currencyPosition" value={formState.currencyPosition} onChange={handleInputChange} className="form-select">
                            <option value="before">Before Amount (e.g., $100)</option>
                            <option value="after">After Amount (e.g., 100$)</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-medium">Default Tax Rate (%)</label>
                        <input type="number" name="taxRate" value={formState.taxRate} onChange={handleInputChange} className="form-input" />
                    </div>
                    <div className="md:col-span-3 flex items-center">
                        <input type="checkbox" name="isTaxInclusive" id="isTaxInclusive" checked={formState.isTaxInclusive} onChange={handleInputChange} className="form-checkbox" />
                        <label htmlFor="isTaxInclusive" className="ml-2 text-sm font-medium">Prices entered are inclusive of tax</label>
                    </div>
                </div>
            </Card>
        </form>
    );
};

export default GeneralSettings;