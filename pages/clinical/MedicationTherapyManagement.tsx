import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useLocalization } from '../../context/LocalizationContext';
import Icon from '../../components/Icon';
import MtmDashboard from './mtm/MtmDashboard';
import InterventionsLogView from './mtm/InterventionsLogView';
import MtmBilling from './mtm/MtmBilling';

type MtmTab = 'dashboard' | 'interventions' | 'billing';

const tabItems: { id: MtmTab, label: string, icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'mtm_dashboard', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg></Icon> },
    { id: 'interventions', label: 'interventions_log', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 016 2zM14 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0114 2zM3.25 5.5A.75.75 0 002.5 6.25v9A2.25 2.25 0 004.75 17.5h10.5A2.25 2.25 0 0017.5 15.25v-9A.75.75 0 0016.75 5.5H3.25zM10 8.25a.75.75 0 000 1.5h.25a.75.75 0 000-1.5H10zM10.75 12a.75.75 0 01.75-.75h.25a.75.75 0 010 1.5h-.25a.75.75 0 01-.75-.75zM8.25 10a.75.75 0 000 1.5h.25a.75.75 0 000-1.5H8.25z" clipRule="evenodd" /></svg></Icon> },
    { id: 'billing', label: 'mtm_billing', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 2.75a.75.75 0 00-1.5 0v1.5a.75.75 0 001.5 0v-1.5zM4.5 12.25a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5h-9.5a.75.75 0 01-.75-.75zM5.25 8.5a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5h-9.5z" /><path fillRule="evenodd" d="M2.5 5.25A2.75 2.75 0 015.25 2.5h9.5A2.75 2.75 0 0117.5 5.25v9.5A2.75 2.75 0 0114.75 17.5h-9.5A2.75 2.75 0 012.5 14.75v-9.5zm2.75-.5a1.25 1.25 0 00-1.25 1.25v9.5c0 .69.56 1.25 1.25 1.25h9.5c.69 0 1.25-.56 1.25-1.25v-9.5c0-.69-.56-1.25-1.25-1.25h-9.5z" clipRule="evenodd" /></svg></Icon> },
];

const MedicationTherapyManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<MtmTab>('dashboard');
    const { t } = useLocalization();

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <MtmDashboard />;
            case 'interventions': return <InterventionsLogView />;
            case 'billing': return <MtmBilling />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title={t('medication_therapy_management')}
                description="Document clinical interventions and manage comprehensive medication reviews."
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
    );
};

export default MedicationTherapyManagement;