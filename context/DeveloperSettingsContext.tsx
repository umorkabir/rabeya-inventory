import React, { createContext, useState, ReactNode, useMemo, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

interface DeveloperSettings {
    isMenuEditorEnabled: boolean;
    isTextEditorEnabled: boolean;
    isMaintenanceModeEnabled: boolean;
}

interface DeveloperSettingsContextType extends DeveloperSettings {
    setIsMenuEditorEnabled: (enabled: boolean) => void;
    setIsTextEditorEnabled: (enabled: boolean) => void;
    setIsMaintenanceModeEnabled: (enabled: boolean) => void;
}

export const DeveloperSettingsContext = createContext<DeveloperSettingsContextType>({} as DeveloperSettingsContextType);

export const DeveloperSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isMenuEditorEnabled, setIsMenuEditorEnabled] = useLocalStorage<boolean>('dev-menu-editor-enabled', true);
    const [isTextEditorEnabled, setIsTextEditorEnabled] = useLocalStorage<boolean>('dev-text-editor-enabled', true);
    const [isMaintenanceModeEnabled, setIsMaintenanceModeEnabled] = useLocalStorage<boolean>('dev-maintenance-mode', false);

    const value = useMemo(() => ({
        isMenuEditorEnabled,
        isTextEditorEnabled,
        isMaintenanceModeEnabled,
        setIsMenuEditorEnabled,
        setIsTextEditorEnabled,
        setIsMaintenanceModeEnabled
    }), [isMenuEditorEnabled, isTextEditorEnabled, isMaintenanceModeEnabled]);

    return (
        <DeveloperSettingsContext.Provider value={value}>
            {children}
        </DeveloperSettingsContext.Provider>
    );
};

export const useDeveloperSettings = () => {
    const context = useContext(DeveloperSettingsContext);
    if (context === undefined) {
        throw new Error('useDeveloperSettings must be used within a DeveloperSettingsProvider');
    }
    return context;
};
