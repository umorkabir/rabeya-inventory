
import React from 'react';
import Card from '../../components/common/Card';
import { Page } from '../../types';
import Icon from '../../components/Icon';

import GeneralSettings from './General';
import ProfilePage from './Profile';
import UserManagement from './UserManagement';
import RolesPermissions from './RolesPermissions';
import PaymentMethods from './PaymentMethods';
import PrintSettings from './PrintSettings';
import HardwareSettings from './HardwareSettings';
import Storage from './Storage';
import AuditLog from './AuditLog';
import Trash from './Trash';
import CustomFields from './CustomFields';
import LicenseManagement from './LicenseManagement';
import SecuritySettings from './SecuritySettings';
import PageHeader from '../../components/common/PageHeader';
import InterfaceEditor from './InterfaceEditor';
import SystemControls from './SystemControls';
import ThemeEditor from './ThemeEditor';
import About from './About';

interface SettingsProps {
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}

const settingsNavItems: { page: Page; label: string; icon: React.ReactNode }[] = [
    { page: 'system_general', label: 'General', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.84 1.75a.75.75 0 01.78 0l4.25 2.125a.75.75 0 010 1.35L8.62 7.35a.75.75 0 01-.78 0L3.62 5.225a.75.75 0 010-1.35L7.84 1.75zM12.62 5.65a.75.75 0 01.78 0l4.25 2.125a.75.75 0 010 1.35l-4.25 2.125a.75.75 0 01-.78 0l-4.25-2.125a.75.75 0 010-1.35L12.62 5.65zM3.62 9.525a.75.75 0 01.78 0l4.25 2.125a.75.75 0 010 1.35L4.4 15.125a.75.75 0 01-.78 0L.37 13a.75.75 0 010-1.35L3.62 9.525z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_profile', label: 'My Profile', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-5.5-2.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM10 12a5.99 5.99 0 00-4.793 2.39A6.483 6.483 0 0010 16.5a6.483 6.483 0 004.793-2.11A5.99 5.99 0 0010 12z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_user_management', label: 'Users', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 00.41-1.412A9.957 9.957 0 0010 12c-2.31 0-4.438.784-6.131 2.095z" /></svg></Icon> },
    { page: 'system_roles', label: 'Roles', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.5 17a4.5 4.5 0 01-1.44-8.765 4.5 4.5 0 018.106-1.752A4.5 4.5 0 0115.5 17h-10z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_payment_methods', label: 'Payment Methods', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M2.25 4.25a.75.75 0 01.75-.75h14.5a.75.75 0 01.75.75v11.5a.75.75 0 01-.75.75H3a.75.75 0 01-.75-.75V4.25zM15.5 8.25a.75.75 0 000-1.5H4.25a.75.75 0 000 1.5H15.5zM4.25 10.5a.75.75 0 01.75.75h3.5a.75.75 0 010 1.5h-3.5a.75.75 0 01-.75-.75z" /></svg></Icon> },
    { page: 'system_print', label: 'Printing', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_hardware', label: 'Hardware', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 5a3 3 0 013-3h10a3 3 0 013 3v10a3 3 0 01-3 3H5a3 3 0 01-3-3V5zm4.5 1.25a.75.75 0 01.75-.75h.01a.75.75 0 01.75.75v.01a.75.75 0 01-.75.75h-.01a.75.75 0 01-.75-.75v-.01zM6.5 8.5a.75.75 0 00-.75.75v.01c0 .414.336.75.75.75h.01a.75.75 0 00.75-.75v-.01a.75.75 0 00-.75-.75h-.01zM9.25 6.25a.75.75 0 01.75-.75h.01a.75.75 0 01.75.75v.01a.75.75 0 01-.75.75h-.01a.75.75 0 01-.75-.75v-.01zM9.25 8.5a.75.75 0 00-.75.75v.01c0 .414.336.75.75.75h.01a.75.75 0 00.75-.75v-.01a.75.75 0 00-.75-.75h-.01zM6.5 12a.75.75 0 01.75-.75h6.5a.75.75 0 010 1.5h-6.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_custom_fields', label: 'Custom Fields', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon> },
    { page: 'system_data', label: 'Data & Storage', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.75.75v.518a4.5 4.5 0 010 8.464V12.5a.75.75 0 01-1.5 0v-.768a4.5 4.5 0 010-8.464V2.75A.75.75 0 0110 2zM5.5 6.5A3 3 0 0010 9.25v1.5A3 3 0 005.5 13.5v-7z" /><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM5.5 6.5a3 3 0 000 7v-7z" /></svg></Icon> },
    { page: 'system_audit_log', label: 'Audit Log', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.046.487.487.416.416.357.357.358.357.416.416.487.487.149-.046a.75.75 0 10.23 1.482A41.02 41.02 0 006 12.22v.443A2.75 2.75 0 008.75 15h2.5A2.75 2.75 0 0014 12.663v-.443c.795-.077-1.58-.22-2.365-.468a.75.75 0 10-.23-1.482l-.149.046-.487-.487-.416-.416-.357-.357-.358-.357-.416-.416-.487-.487-.149-.046a.75.75 0 10-.23-1.482A41.02 41.02 0 0014 3.78v-.03A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.67.093 2.5.26V6.44c-.422-.073-.847-.11-1.25-.11s-.828.037-1.25.11V4.26c.83-.167 1.66-.26 2.5-.26z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_trash', label: 'Trash', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.046.487.487.416.416.357.357.358.357.416.416.487.487.149-.046a.75.75 0 10.23 1.482A41.02 41.02 0 006 12.22v.443A2.75 2.75 0 008.75 15h2.5A2.75 2.75 0 0014 12.663v-.443c.795-.077-1.58-.22-2.365-.468a.75.75 0 10-.23-1.482l-.149.046-.487-.487-.416-.416-.357-.357-.358-.357-.416-.416-.487-.487-.149-.046a.75.75 0 10-.23-1.482A41.02 41.02 0 0014 3.78v-.03A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.67.093 2.5.26V6.44c-.422-.073-.847-.11-1.25-.11s-.828.037-1.25.11V4.26c.83-.167 1.66-.26 2.5-.26z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_license', label: 'License', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.5 5.5a.75.75 0 01.75-.75H15a.75.75 0 01.75.75v4.25a.75.75 0 01-1.5 0V6.66l-4.22 4.22a.75.75 0 01-1.06-1.06L13.34 6h-2.59a.75.75 0 01-.75-.75z" clipRule="evenodd" /><path fillRule="evenodd" d="M3.75 3A1.75 1.75 0 002 4.75v10.5A1.75 1.75 0 003.75 17h10.5A1.75 1.75 0 0016 15.25V9a.75.75 0 00-1.5 0v6.25c0 .138-.112.25-.25.25H3.75a.25.25 0 01-.25-.25V4.75c0-.138.112.25.25-.25H9a.75.75 0 000-1.5H3.75z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_security', label: 'Security', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 1a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 1zM5.036 3.036a.75.75 0 011.06 0l1.06 1.06a.75.75 0 01-1.06 1.06l-1.06-1.06a.75.75 0 010-1.06zM13.964 3.036a.75.75 0 011.06 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06zM3 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 013 10zm12.5 0a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM5.036 16.964a.75.75 0 010-1.06l1.06-1.06a.75.75 0 111.06 1.06l-1.06 1.06a.75.75 0 01-1.06 0zM13.964 16.964a.75.75 0 01-1.06 0l-1.06-1.06a.75.75 0 111.06-1.06l1.06 1.06a.75.75 0 010 1.06zM10 17a.75.75 0 01-.75.75v1.5a.75.75 0 011.5 0v-1.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon> },
    { page: 'system_controls', label: 'System Controls', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M7 3.5A1.5 1.5 0 018.5 2h3a1.5 1.5 0 011.5 1.5v1.5a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 017 5V3.5zMA1.5 1.5 0 012 9.5h3a1.5 1.5 0 011.5 1.5v3A1.5 1.5 0 015 15.5H2a1.5 1.5 0 01-1.5-1.5v-3A1.5 1.5 0 012 9.5zM15 8a1.5 1.5 0 00-1.5 1.5v3a1.5 1.5 0 001.5 1.5h3a1.5 1.5 0 001.5-1.5v-3A1.5 1.5 0 0018 8h-3z" /></svg></Icon> },
    { page: 'system_interface_editor', label: 'Interface Editor', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" /><path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" /></svg></Icon> },
    { page: 'system_theme_editor', label: 'Theme Editor', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.25 4A2.25 2.25 0 001 6.25v7.5A2.25 2.25 0 003.25 16h7.5A2.25 2.25 0 0013 13.75v-7.5A2.25 2.25 0 0010.75 4h-7.5zM19 6.25a2.25 2.25 0 00-2.25-2.25H9.92a.75.75 0 000 1.5h6.83A.75.75 0 0117.5 6.25v6.83a.75.75 0 001.5 0v-6.83z" /></svg></Icon> },
    { page: 'system_about', label: 'About & Updates', icon: <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" /></svg></Icon> },
];

const Settings: React.FC<SettingsProps> = ({ currentPage, setCurrentPage }) => {
    
    const renderContent = () => {
        switch (currentPage) {
            case 'system_general': return <GeneralSettings />;
            case 'system_profile': return <ProfilePage />;
            case 'system_user_management': return <UserManagement />;
            case 'system_roles': return <RolesPermissions />;
            case 'system_payment_methods': return <PaymentMethods />;
            case 'system_print': return <PrintSettings />;
            case 'system_hardware': return <HardwareSettings />;
            case 'system_data': return <Storage />;
            case 'system_audit_log': return <AuditLog />;
            case 'system_trash': return <Trash />;
            case 'system_custom_fields': return <CustomFields />;
            case 'system_license': return <LicenseManagement />;
            case 'system_security': return <SecuritySettings />;
            case 'system_interface_editor': return <InterfaceEditor />;
            case 'system_controls': return <SystemControls />;
            case 'system_theme_editor': return <ThemeEditor />;
            case 'system_about': return <About />;
            default: return <GeneralSettings />;
        }
    };
    
    const activeItem = settingsNavItems.find(item => item.page === currentPage);
    const pageTitle = activeItem?.label || "Settings";
    const pageDescription = "Manage your pharmacy's configuration and system settings.";

    // For Interface Editor, render without the side nav
    if (currentPage === 'system_interface_editor' || currentPage === 'system_theme_editor') {
        return (
            <div className="p-6">
                <PageHeader title={pageTitle} description={pageDescription} />
                <div className="mt-8">
                    {renderContent()}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <PageHeader
                title={pageTitle}
                description={pageDescription}
            />
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                <div className="lg:col-span-1">
                    <Card className="p-2">
                        <nav className="space-y-1">
                            {settingsNavItems.map(item => {
                                // Hide dev-only pages from the main settings nav
                                if (['system_interface_editor', 'system_controls', 'system_theme_editor'].includes(item.page)) {
                                    return null;
                                }
                                return (
                                <button
                                    key={item.page}
                                    onClick={() => setCurrentPage(item.page)}
                                    className={`w-full flex items-center gap-3 p-2.5 rounded-md text-sm font-medium transition-colors settings-nav-item ${
                                        currentPage === item.page
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                                    }`}
                                >
                                    {item.icon}
                                    {item.label}
                                </button>
                            )})}
                        </nav>
                    </Card>
                </div>
                <div className="lg:col-span-4">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default Settings;
