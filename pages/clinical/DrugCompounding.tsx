import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useLocalization } from '../../context/LocalizationContext';
import Icon from '../../components/Icon';
import ManageFormulas from './compounding/ManageFormulas';
import CompoundingLogView from './compounding/CompoundingLogView';
import IngredientInventory from './compounding/IngredientInventory';

type CompoundingTab = 'formulas' | 'log' | 'inventory';

const tabItems: { id: CompoundingTab, label: string, icon: React.ReactNode }[] = [
    { id: 'formulas', label: 'formulas', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M7.25 9.5a.75.75 0 01.75-.75h4a.75.75 0 010 1.5h-4a.75.75 0 01-.75-.75z" /><path fillRule="evenodd" d="M3 17.25v-1.126c0-.66.425-1.247 1.05-1.472L8.25 13.5v-2.25l-2.05-1.025a1.5 1.5 0 01-.869-1.353V6.25c0-.66.425-1.247 1.05-1.472L10.5 4.5l4.139.517a1.875 1.875 0 011.611 1.85v8.266a1.875 1.875 0 01-1.61 1.85L10.5 18l-4.14-.517A1.875 1.875 0 013 15.633V4.75A2.75 2.75 0 015.75 2h8.5A2.75 2.75 0 0117 4.75v10.5A2.75 2.75 0 0114.25 18h-8.5A2.75 2.75 0 013 15.25v-1.126zM11.75 15a.75.75 0 000-1.5H8.25a.75.75 0 000 1.5h3.5z" clipRule="evenodd" /></svg></Icon> },
    { id: 'log', label: 'compounding_log', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 016 2zM14 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0114 2zM3.25 5.5A.75.75 0 002.5 6.25v9A2.25 2.25 0 004.75 17.5h10.5A2.25 2.25 0 0017.5 15.25v-9A.75.75 0 0016.75 5.5H3.25zM6.5 8.75a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0v-4.5zM9.5 8.75a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0v-4.5zM12.5 8.75a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0v-4.5z" clipRule="evenodd" /></svg></Icon> },
    { id: 'inventory', label: 'ingredient_inventory', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11 2a1 1 0 00-2 0v2.336A5.013 5.013 0 006.12 4.9a1 1 0 00-1.24 1.58C6.01 7.23 7 8.243 7 9.477V12.5a1 1 0 001 1h4a1 1 0 001-1V9.477c0-1.234.99-2.247 2.12-2.997a1 1 0 00-1.24-1.58A5.013 5.013 0 0011 4.336V2zM4.75 14.5a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5h-9.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
];

const DrugCompounding: React.FC = () => {
    const [activeTab, setActiveTab] = useState<CompoundingTab>('formulas');
    const { t } = useLocalization();

    const renderContent = () => {
        switch (activeTab) {
            case 'formulas': return <ManageFormulas />;
            case 'log': return <CompoundingLogView />;
            case 'inventory': return <IngredientInventory />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title={t('drug_compounding')}
                description="Manage formulas, log compounded products, and track ingredient inventory."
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

export default DrugCompounding;