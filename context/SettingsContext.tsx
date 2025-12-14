

import React, { createContext, useState, ReactNode, useMemo, useContext, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Settings } from '../types';

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  resetSettings: () => void;
}

const defaultSettings: Settings = {
    pharmacyName: 'Rabeya Pharma',
    pharmacyBio: 'Your Complete Pharmacy Solution',
    address: '123 Health St, Medicine City',
    phone: '555-0101',
    email: 'contact@rabeyapharma.com',
    website: 'www.rabeyapharma.com',
    logoUrl: '/logo.png',
    currencySymbol: '$',
    currencyPosition: 'before',
    taxRate: 5,
    isTaxInclusive: false,
    lowStockThreshold: 10,
    autoPrintAfterSale: false,
    // Loyalty Program
    loyaltyEnabled: true,
    loyaltyPointsPerDollar: 1, // 1 point per dollar spent
    loyaltyPointValue: 0.05, // 1 point = 5 cents
    // Print settings
    paperWidth: 80,
    fontSize: 14,
    fontFamily: "'Courier New', Courier, monospace",
    showLogo: true,
    showAddress: true,
    showPhoneEmail: true,
    receiptHeader: 'TAX INVOICE',
    receiptFooter: 'Thank you for your business!',
    showInvoiceId: true,
    showDateTime: true,
    showCustomerName: true,
    showSoldBy: true,
    showDiscountDetails: true,
    showTaxOnReceipt: true,
    showPaymentMethod: true,
    showBarcode: true,
    paymentMethods: [
        { id: 'cash', name: 'Cash' },
        { id: 'card', name: 'Card' },
        { id: 'mobile_money', name: 'Mobile Money' },
    ],
    taxId: '',
};

export const SettingsContext = createContext<SettingsContextType>({} as SettingsContextType);

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useLocalStorage<Settings>('app-settings', defaultSettings);
  
  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  const value = useMemo(() => ({ settings, updateSettings, resetSettings }), [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};