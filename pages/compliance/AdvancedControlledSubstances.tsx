import React, { useState, useContext, useRef } from 'react';
import { DataContext } from '../../context/DataContext';
import { useLocalization } from '../../context/LocalizationContext';
import { PendingControlledSubstancePickup } from '../../types';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import Icon from '../../components/Icon';
import SignaturePad, { SignaturePadHandles } from '../../components/compliance/SignaturePad';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import CsLogView from './CsLogView';
import CsReporting from './CsReporting';

type CsTab = 'pickups' | 'log' | 'reporting';

const tabItems: { id: CsTab, label: string, icon: React.ReactNode }[] = [
    { id: 'pickups', label: 'pending_pickups', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" /></svg></Icon> },
    { id: 'log', label: 'transaction_log', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M2.25 3h15.5a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75H2.25a.75.75 0 01-.75-.75V3.75a.75.75 0 01.75-.75zM3 15.5h14V9.25H3V15.5zM3 7.75h14V4.5H3v3.25z" /></svg></Icon> },
    { id: 'reporting', label: 'reporting', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0015.5 2h-11zM10 4a.75.75 0 00-1.5 0v1.5h-1.5a.75.75 0 000 1.5h1.5v1.5a.75.75 0 001.5 0v-1.5h1.5a.75.75 0 000-1.5h-1.5V4zM5.75 12a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
];


const AdvancedControlledSubstances: React.FC = () => {
    const { pendingPickups, dispenseControlledSubstance } = useContext(DataContext);
    const { t } = useLocalization();
    const { addNotification } = useNotification();
    
    const [activeTab, setActiveTab] = useState<CsTab>('pickups');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPickup, setSelectedPickup] = useState<PendingControlledSubstancePickup | null>(null);
    const [signatureName, setSignatureName] = useState('');
    const signaturePadRef = useRef<SignaturePadHandles>(null);

    const handleDispenseClick = (pickup: PendingControlledSubstancePickup) => {
        setSelectedPickup(pickup);
        setSignatureName(pickup.patientName);
        setIsModalOpen(true);
    };

    const handleConfirmDispense = () => {
        const signatureData = signaturePadRef.current?.getSignatureData();
        if (!signatureData) {
            addNotification('A signature is required to dispense.', 'error');
            return;
        }
        if (!signatureName.trim()) {
            addNotification('Please enter the name of the person signing.', 'error');
            return;
        }
        if (selectedPickup) {
            dispenseControlledSubstance(selectedPickup.id, signatureData, signatureName.trim());
            addNotification('Dispensing logged successfully with signature.', 'success');
            setIsModalOpen(false);
            setSelectedPickup(null);
        }
    };

    const renderPickups = () => (
         <Card>
            <h2 className="text-xl font-semibold mb-2">{t('pending_pickups')}</h2>
            <p className="text-sm text-text-secondary mb-4">These items have been sold and are awaiting patient pickup and signature.</p>
            <div className="space-y-3">
                {pendingPickups.length > 0 ? pendingPickups.map(pickup => (
                    <div key={pickup.id} className="p-3 bg-subtle rounded-lg flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{pickup.productName} <span className="text-sm font-normal">({pickup.variationName})</span></p>
                            <p className="text-sm text-text-secondary">For: {pickup.patientName} (Ref: {pickup.saleInvoiceId})</p>
                        </div>
                        <button onClick={() => handleDispenseClick(pickup)} className="btn btn-primary">
                            {t('dispense')}
                        </button>
                    </div>
                )) : (
                    <p className="text-center py-8 text-text-secondary">No pending pickups.</p>
                )}
            </div>
        </Card>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'pickups': return renderPickups();
            case 'log': return <CsLogView />;
            case 'reporting': return <CsReporting />;
            default: return null;
        }
    }
    
    return (
        <>
            <div className="space-y-6">
                <PageHeader 
                    title={t('advanced_controlled_substances')}
                    description="Manage pickup, view logs, and generate reports for controlled substances."
                />
                <div className="border-b border-border">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {tabItems.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors ${
                                    activeTab === tab.id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-text-secondary hover:border-border hover:text-text-primary'
                                }`}
                            >
                                {tab.icon}
                                {t(tab.label as any)}
                            </button>
                        ))}
                    </nav>
                </div>
                <div>
                    {renderContent()}
                </div>
            </div>

            {isModalOpen && selectedPickup && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
                    <div className="card w-full max-w-lg m-4 transform transition-all animate-fade-in-up">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">{t('capture_signature')}</h2>
                            <button onClick={() => setIsModalOpen(false)} aria-label="Close" className="btn btn-ghost !p-1">
                                <Icon className="w-5 h-5">X</Icon>
                            </button>
                        </div>

                        <div className="p-3 bg-subtle rounded-lg mb-4 text-sm">
                            <p><strong>Patient:</strong> {selectedPickup.patientName}</p>
                            <p><strong>Medication:</strong> {selectedPickup.productName} ({selectedPickup.variationName})</p>
                            <p><strong>Quantity:</strong> {selectedPickup.quantity}</p>
                        </div>
                        
                        <div className="space-y-4">
                             <div>
                                <label htmlFor="signatureName" className="block text-sm font-medium">Name of Person Signing</label>
                                <input id="signatureName" type="text" value={signatureName} onChange={e => setSignatureName(e.target.value)} className="form-input" />
                            </div>
                            <SignaturePad ref={signaturePadRef} />
                            <div className="flex justify-between items-center">
                                <button onClick={() => signaturePadRef.current?.clear()} className="btn btn-secondary">{t('clear_signature')}</button>
                                <button onClick={handleConfirmDispense} className="btn btn-primary">{t('confirm_dispense')}</button>
                            </div>
                        </div>
                        <p className="text-xs text-text-secondary mt-4">I, {signatureName || '[Name]'}, confirm that I have received the medication listed above.</p>
                    </div>
                </div>
            )}
        </>
    );
};

export default AdvancedControlledSubstances;