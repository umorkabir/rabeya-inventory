import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useLocalization } from '../../context/LocalizationContext';
import Icon from '../../components/Icon';
import Workflows from './communications/Workflows';
import History from './communications/History';
import Templates from './communications/Templates';
import Card from '../../components/common/Card';

type CommunicationTab = 'workflows' | 'history' | 'templates' | 'configuration';

const tabItems: { id: CommunicationTab, label: string, icon: React.ReactNode }[] = [
    { id: 'workflows', label: 'workflows', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.356 2.006 1.5 1.5 0 012.332-1.635 2.5 2.5 0 004.38-1.077l.08-.403.036-.184A.75.75 0 0113.5 10h3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-1.326a.75.75 0 01-.688-.75zM10 2.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM8.336 17.209a2.5 2.5 0 00-4.38 1.077l-.08.403-.036.184a.75.75 0 01-1.423-.464l.036-.184.08-.403a5.5 5.5 0 019.356-2.006 1.5 1.5 0 01-2.332 1.635zM10 17.5a.75.75 0 01-.75-.75v-3a.75.75 0 011.5 0v3a.75.75 0 01-.75-.75zM2.5 10a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM16.5 10a.75.75 0 01.75-.75h.75a.75.75 0 010 1.5h-.75a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
    { id: 'history', label: 'history', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" /></svg></Icon> },
    { id: 'templates', label: 'templates', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" /><path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" /></svg></Icon> },
    { id: 'configuration', label: 'Configuration', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.013 2.513a.75.75 0 01.495.834l-1.25 5a.75.75 0 01-1.496-.334l1.25-5a.75.75 0 011-.5zM12.5 9a.75.75 0 00-1.5 0v5.69l-1.78-1.028a.75.75 0 00-.75.028l-3.25 1.876a.75.75 0 00.375 1.364l7.5-1.25a.75.75 0 00.578-1.048l-2.5-5.69zM3 10a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5A.75.75 0 013 10zM3.75 12a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5h-1.5zM6 15.75a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
];

const Configuration: React.FC = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
        <Card>
            <h3 className="text-xl font-semibold mb-2">SMS Provider (Twilio)</h3>
            <p className="text-sm text-text-secondary mb-4">Connect your Twilio account to enable SMS notifications.</p>
            <form className="space-y-4">
                <div>
                    <label className="text-sm font-medium">Twilio Account SID</label>
                    <input type="text" className="form-input" placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" />
                </div>
                 <div>
                    <label className="text-sm font-medium">Twilio Auth Token</label>
                    <input type="password" placeholder="••••••••••••••••••••" className="form-input" />
                </div>
                <div>
                    <label className="text-sm font-medium">Twilio Phone Number</label>
                    <input type="text" className="form-input" placeholder="+15017122661" />
                </div>
                <div className="text-right">
                    <button type="submit" className="btn btn-primary">Save Twilio Settings</button>
                </div>
            </form>
        </Card>
        <Card>
             <h3 className="text-xl font-semibold mb-2">Email Provider (SendGrid)</h3>
            <p className="text-sm text-text-secondary mb-4">Connect an email provider to enable email notifications.</p>
            <form className="space-y-4">
                <div>
                    <label className="text-sm font-medium">Provider API Key</label>
                    <input type="password" placeholder="••••••••••••••••••••" className="form-input" />
                </div>
                 <div>
                    <label className="text-sm font-medium">"From" Email Address</label>
                    <input type="email" placeholder="noreply@yourpharmacy.com" className="form-input" />
                </div>
                <div className="h-[52px]"></div>
                <div className="text-right">
                    <button type="submit" className="btn btn-primary">Save Email Settings</button>
                </div>
            </form>
        </Card>
    </div>
);

const AutomatedCommunications: React.FC = () => {
    const [activeTab, setActiveTab] = useState<CommunicationTab>('workflows');
    const { t } = useLocalization();

    const renderContent = () => {
        switch (activeTab) {
            case 'workflows': return <Workflows />;
            case 'history': return <History />;
            case 'templates': return <Templates />;
            case 'configuration': return <Configuration />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title={t('automated_communications')}
                description="Engage your customers with automated SMS and email notifications."
            />
            
            <div className="border-b border-border">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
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
                            {t(tab.label as any, tab.label)}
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

export default AutomatedCommunications;