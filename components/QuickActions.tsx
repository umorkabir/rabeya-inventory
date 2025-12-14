import React, { useState, useRef, useEffect } from 'react';
import { Page } from '../types';
import Icon from './Icon';
import Tooltip from './common/Tooltip';

interface QuickActionsProps {
    setCurrentPage: (page: Page) => void;
}

const actionItems: { page: Page, label: string, icon: React.ReactNode }[] = [
    { page: 'sales_pos', label: 'New Sale', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M1 1.75A.75.75 0 011.75 1h1.628a1.75 1.75 0 011.734 1.51L5.18 3a6.57 6.57 0 01.241.511l3.66 6.1a.75.75 0 01-.646 1.14l-4.243-.809a.75.75 0 01-.596-.738V5.562a1.75 1.75 0 00-1.75-1.75H1.75A.75.75 0 011 3.062V1.75z" /><path d="M16.494 4.342a1.75 1.75 0 00-2.124-2.124L10 6.613 5.63 2.218a1.75 1.75 0 00-2.124 2.124L7.875 10l-4.37 4.404a1.75 1.75 0 002.124 2.124L10 13.388l4.37 4.14a1.75 1.75 0 002.124-2.124L12.125 10l4.37-4.404z" /></svg> },
    { page: 'medicines_add_new', label: 'New Product', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.75 21h12.5a2.25 2.25 0 002.25-2.25V5.25A2.25 2.25 0 0016.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21zM5 6.75A.75.75 0 015.75 6h8.5a.75.75 0 010 1.5h-8.5A.75.75 0 015 6.75zM5 9.75A.75.75 0 015.75 9h8.5a.75.75 0 010 1.5h-8.5A.75.75 0 015 9.75z" /></svg> },
    { page: 'customers_add_new', label: 'New Customer', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M11 5a3 3 0 11-6 0 3 3 0 016 0zM2.615 16.26c-1.056-.99-1.33-2.583-.72-3.834.611-1.252 1.896-2.026 3.42-2.186a10.48 10.48 0 012.37.254c.783.21 1.54.51 2.22.888.68.378 1.303.84 1.854 1.369a.75.75 0 01-1.203.904 7.42 7.42 0 00-2.2-1.295 8.98 8.98 0 00-3.323-.424c-1.12.12-1.99.68-2.392 1.41-.403.73-.263 1.67.433 2.37.695.698 1.706.945 2.68.649.975-.296 1.836-.93 2.493-1.782a.75.75 0 111.255.844c-1.02.94-2.362 1.63-3.818 1.83-1.457.2-2.955-.13-4.162-1.08zM17.75 12.25a.75.75 0 01.75.75v2.25h2.25a.75.75 0 010 1.5H18.5v2.25a.75.75 0 01-1.5 0V16.5h-2.25a.75.75 0 010-1.5H17v-2.25a.75.75 0 01.75-.75z" /></svg> },
    { page: 'purchases_new', label: 'New Purchase', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v6.5a.75.75 0 01-1.5 0v-6.5A.75.75 0 0110 2zM3.832 7.214a.75.75 0 01.52.05l3.203 1.922a.75.75 0 11-.704 1.228L4 8.188V16.5A1.5 1.5 0 005.5 18h9a1.5 1.5 0 001.5-1.5V8.188l-2.851 2.228a.75.75 0 11-.704-1.228l3.203-1.922a.75.75 0 01.52-.05A3.25 3.25 0 0118 10.37V16.5a3 3 0 01-3 3h-9a3 3 0 01-3-3V10.37a3.25 3.25 0 011.832-3.156z" clipRule="evenodd" /></svg> },
];

const QuickActions: React.FC<QuickActionsProps> = ({ setCurrentPage }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);
    
    const handleActionClick = (page: Page) => {
        setCurrentPage(page);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <Tooltip text="Quick Actions" position="bottom">
                <button onClick={() => setIsOpen(!isOpen)} className="btn btn-secondary !p-2">
                    <Icon className="w-5 h-5">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg>
                    </Icon>
                </button>
            </Tooltip>

            {isOpen && (
                <div className="popover-panel absolute left-0 top-full mt-2 w-48 py-1 z-50 animate-fade-in-up">
                    {actionItems.map(item => (
                         <button
                            key={item.page}
                            onClick={() => handleActionClick(item.page)}
                            className="w-full text-left flex items-center px-3 py-2 text-sm text-text-secondary rounded-md hover:bg-subtle hover:text-text-primary"
                        >
                            <Icon className="w-5 h-5 mr-3">{item.icon}</Icon>
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default QuickActions;
