import React, { useState, useEffect } from 'react';
import Icon from './Icon';
import UserMenu from './UserMenu';
import SearchModal from './common/SearchModal';
import { Page } from '../types';
import OfflineIndicator from './common/OfflineIndicator';
import ThemeCustomizer from './ThemeCustomizer';

interface HeaderProps {
  onToggleSidebar: () => void;
  setCurrentPage: (page: Page) => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectCustomer: (customerId: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, setCurrentPage, onSelectMedicine, onSelectCustomer }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      <header className="bg-card flex-shrink-0 h-16 border-b border-border flex items-center justify-between px-4 sm:px-6 z-20 no-print">
        <div className="flex items-center gap-2">
          <button onClick={onToggleSidebar} className="btn btn-ghost !p-2 lg:hidden">
            <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg></Icon>
          </button>
          
          <button onClick={() => setIsSearchOpen(true)} className="flex items-center gap-2 text-sm w-full max-w-md p-2 rounded-lg bg-bg-subtle text-text-secondary hover:bg-border transition-colors">
            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" /></svg></Icon>
            <span className="flex-grow text-left">Search...</span>
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeCustomizer />
          <div className="h-5 w-px bg-border mx-1"></div>
          <OfflineIndicator />
          <UserMenu setCurrentPage={setCurrentPage} />
        </div>
      </header>
      <SearchModal 
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setCurrentPage={setCurrentPage}
        onSelectMedicine={onSelectMedicine}
        onSelectCustomer={onSelectCustomer}
      />
    </>
  );
};

export default Header;