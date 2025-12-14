import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import ManageClients from './clients/ManageClients';
import ManageInvoices from './invoices/ManageInvoices';
import GenerateStatements from './statements/GenerateStatements';
import RecordPayments from './payments/RecordPayments';
import AccountingIntegrations from './integrations/AccountingIntegrations';
import Icon from '../../components/Icon';
import { useLocalization } from '../../context/LocalizationContext';

type BillingTab = 'invoices' | 'clients' | 'statements' | 'payments' | 'integrations';

const tabItems: { id: BillingTab, label: string, icon: React.ReactNode }[] = [
    { id: 'invoices', label: 'invoices', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.5 2A1.5 1.5 0 002 3.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75V3.5A1.5 1.5 0 003.5 2zM3.5 6A1.5 1.5 0 002 7.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75V7.5A1.5 1.5 0 003.5 6zM3.5 10A1.5 1.5 0 002 11.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75v-1.256A1.5 1.5 0 003.5 10zM7 2.25a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7zM7 6.75a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7zM7 11.25a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7z" /></svg></Icon> },
    { id: 'clients', label: 'clients', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 00.41-1.412A9.957 9.957 0 0010 12c-2.31 0-4.438.784-6.131 2.095z" /></svg></Icon> },
    { id: 'statements', label: 'statements', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.992 4.012a.75.75 0 01.75.75v10.5a.75.75 0 01-1.5 0V5.512l-7.72 7.72a.75.75 0 01-1.06-1.06l7.72-7.72H5.513a.75.75 0 010-1.5h10.479z" clipRule="evenodd" /></svg></Icon> },
    { id: 'payments', label: 'payments', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.5 3A1.5 1.5 0 002 4.5v11A1.5 1.5 0 003.5 17h13a1.5 1.5 0 001.5-1.5v-11A1.5 1.5 0 0016.5 3h-13zM10.5 5a.5.5 0 00-1 0v1.5H8a.5.5 0 000 1h1.5V9a.5.5 0 001 0V7.5H12a.5.5 0 000-1h-1.5V5zM6 11.5a.5.5 0 01.5-.5h7a.5.5 0 010 1h-7a.5.5 0 01-.5-.5z" /></svg></Icon> },
    { id: 'integrations', label: 'integrations', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.604 4.25a.75.75 0 01.196 1.043l-1.354 2.256a.75.75 0 00.39 1.253l2.256-.451a.75.75 0 01.9,851l3.5-3.5a.75.75 0 010-1.06l-3.5-3.5a.75.75 0 01-.851-.9l.451-2.256a.75.75 0 00-1.253-.39L9.605 3.057a.75.75 0 01-1.043-.196 9.75 9.75 0 00-5.353-3.867.75.75 0 00-.71.956 9.75 9.75 0 003.867 5.353.75.75 0 01.196 1.043l-1.354 2.256a.75.75 0 00.39 1.253l2.256-.451a.75.75 0 01.9.851l-3.5 3.5a.75.75 0 01-1.06 0l-3.5-3.5a.75.75 0 01.851-.9l2.256-.451a.75.75 0 00.39-1.253L2.24 9.605a.75.75 0 01-1.043-.196A9.75 9.75 0 00-2.67 4.057a.75.75 0 00.956.71 9.75 9.75 0 005.353 3.867z" clipRule="evenodd" /></svg></Icon> },
];

const InstitutionalBilling: React.FC = () => {
    const [activeTab, setActiveTab] = useState<BillingTab>('invoices');
    const { t } = useLocalization();

    const renderContent = () => {
        switch (activeTab) {
            case 'clients': return <ManageClients />;
            case 'invoices': return <ManageInvoices />;
            case 'statements': return <GenerateStatements />;
            case 'payments': return <RecordPayments />;
            case 'integrations': return <AccountingIntegrations />;
            default: return <ManageInvoices />;
        }
    };
    
    return (
        <div className="space-y-6">
            <PageHeader
                title="Institutional Billing"
                description="Manage invoices, payments, and statements for your business clients."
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

export default InstitutionalBilling;