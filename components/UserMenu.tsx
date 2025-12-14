
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import Icon from './Icon';
import { Page } from '../types';

interface UserMenuProps {
    setCurrentPage: (page: Page) => void;
}

const MenuItem: React.FC<{ icon: React.ReactNode, label: string, onClick: () => void }> = ({ icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="w-full text-left flex items-center px-3 py-2 text-sm text-text-secondary rounded-md hover:bg-subtle hover:text-text-primary"
        role="menuitem"
    >
        <Icon className="w-5 h-5 mr-3">{icon}</Icon>
        {label}
    </button>
);


const UserMenu: React.FC<UserMenuProps> = ({ setCurrentPage }) => {
    const { user, logout } = useAuth();
    const { language, setLanguage, t } = useLocalization();
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    if (!user) return null;

    const checkIcon = <Icon className="w-4 h-4 text-primary"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" /></svg></Icon>;

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="flex items-center space-x-3 p-1 rounded-full hover:bg-subtle transition-colors"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold flex-shrink-0">
                        {user.name.charAt(0)}
                    </div>
                )}
                <div className="hidden md:flex items-center gap-1">
                    <div className="text-left">
                        <p className="text-sm font-semibold text-text-primary leading-tight">{user.name}</p>
                        <p className="text-xs text-text-secondary capitalize leading-tight">{user.role}</p>
                    </div>
                    <Icon className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                    </Icon>
                </div>
            </button>
            {isOpen && (
                <div 
                    className="popover-panel absolute right-0 top-full mt-2 w-64 p-2 z-50 animate-fade-in-up" 
                    role="menu" 
                    aria-orientation="vertical"
                >
                    <div className="flex items-center gap-3 p-2 border-b border-border mb-2">
                         {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl flex-shrink-0">
                                {user.name.charAt(0)}
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-semibold text-text-primary truncate">{user.name}</p>
                            <p className="text-xs text-text-secondary truncate">{user.email}</p>
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                        <MenuItem 
                            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-5.5-2.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM10 12a5.99 5.99 0 00-4.793 2.39A6.483 6.483 0 0010 16.5a6.483 6.483 0 004.793-2.11A5.99 5.99 0 0010 12z" clipRule="evenodd" /></svg>}
                            label="My Profile"
                            onClick={() => { setCurrentPage('system_profile'); setIsOpen(false); }}
                        />
                         <MenuItem 
                            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.013 2.513a.75.75 0 01.495.834l-1.25 5a.75.75 0 01-1.496-.334l1.25-5a.75.75 0 011-.5zM12.5 9a.75.75 0 00-1.5 0v5.69l-1.78-1.028a.75.75 0 00-.75.028l-3.25 1.876a.75.75 0 00.375 1.364l7.5-1.25a.75.75 0 00.578-1.048l-2.5-5.69zM3 10a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5A.75.75 0 013 10zM3.75 12a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5h-1.5zM6 15.75a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg>}
                            label={t('settings')}
                            onClick={() => { setCurrentPage('system_general'); setIsOpen(false); }}
                        />
                    </div>
                    
                    <div className="border-t my-2 border-border"></div>

                    <div>
                        <p className="px-3 pt-1 pb-1 text-xs font-semibold text-text-secondary">{t('language')}</p>
                        <button onClick={() => setLanguage('en')} className="w-full text-left flex items-center justify-between px-3 py-2 text-sm text-text-secondary rounded-md hover:bg-subtle hover:text-text-primary">
                            <span>{t('english')}</span>
                            {language === 'en' && checkIcon}
                        </button>
                        <button onClick={() => setLanguage('es')} className="w-full text-left flex items-center justify-between px-3 py-2 text-sm text-text-secondary rounded-md hover:bg-subtle hover:text-text-primary">
                            <span>{t('spanish')}</span>
                            {language === 'es' && checkIcon}
                        </button>
                        <button onClick={() => setLanguage('bn')} className="w-full text-left flex items-center justify-between px-3 py-2 text-sm text-text-secondary rounded-md hover:bg-subtle hover:text-text-primary">
                            <span>{t('bengali')}</span>
                            {language === 'bn' && checkIcon}
                        </button>
                    </div>

                    <div className="border-t my-2 border-border"></div>
                    
                    <MenuItem 
                        icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" /><path fillRule="evenodd" d="M16.72 9.22a.75.75 0 011.06 0l.75.75a.75.75 0 010 1.06l-.75.75a.75.75 0 01-1.06 0l-2.25-2.25a.75.75 0 010-1.06l2.25-2.25a.75.75 0 011.06 0l.75.75a.75.75 0 010 1.06l-.75.75L16.72 10l-.75-.75a.75.75 0 010-1.06l.75-.75z" clipRule="evenodd" /></svg>}
                        label={t('logout')}
                        onClick={logout}
                    />
                </div>
            )}
        </div>
    );
};

export default UserMenu;
