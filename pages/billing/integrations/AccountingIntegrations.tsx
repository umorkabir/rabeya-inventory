import React from 'react';
import Card from '../../../components/common/Card';
import Icon from '../../../components/Icon';
import { useLocalization } from '../../../context/LocalizationContext';

const IntegrationCard: React.FC<{ name: string, logoUrl: string, description: string, translationKey: 'connect_quickbooks' | 'connect_xero' }> = ({ name, logoUrl, description, translationKey }) => {
    const { t } = useLocalization();
    return (
        <Card>
            <div className="flex flex-col items-center text-center">
                <img src={logoUrl} alt={`${name} Logo`} className="h-16 mb-4" />
                <h3 className="text-xl font-bold">{name}</h3>
                <p className="text-sm text-text-secondary mt-2 mb-4 h-16">{description}</p>
                <button className="btn btn-primary w-full">
                    {t(translationKey)}
                </button>
            </div>
        </Card>
    );
};

const AccountingIntegrations: React.FC = () => {
    return (
        <div className="animate-fade-in-up">
            <p className="text-center text-text-secondary mb-6 max-w-2xl mx-auto">
                Connect your accounting software to automatically sync invoices, payments, and expenses. This streamlines your bookkeeping and provides a real-time view of your pharmacy's financial health.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                <IntegrationCard 
                    name="QuickBooks"
                    logoUrl="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Intuit_QuickBooks_logo.svg/2560px-Intuit_QuickBooks_logo.svg.png"
                    description="Sync your sales and expense data directly with QuickBooks Online for seamless accounting."
                    translationKey="connect_quickbooks"
                />
                 <IntegrationCard 
                    name="Xero"
                    logoUrl="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Xero_software_logo.svg/2560px-Xero_software_logo.svg.png"
                    description="Automate your bookkeeping by connecting to Xero. Invoices and payments are synced automatically."
                    translationKey="connect_xero"
                />
            </div>
        </div>
    );
};

export default AccountingIntegrations;