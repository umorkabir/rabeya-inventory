import React, { createContext, useState, ReactNode, useContext, useCallback, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { translations as defaultTranslations } from '../i18n/locales';

type Language = keyof typeof defaultTranslations;
export type TranslationKey = keyof typeof defaultTranslations.en;

interface LocalizationContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  translations: typeof defaultTranslations;
  updateTranslation: (key: TranslationKey, value: string) => void;
  t: (key: TranslationKey, fallback?: string) => string;
}

export const LocalizationContext = createContext<LocalizationContextType>({} as LocalizationContextType);

interface LocalizationProviderProps {
  children: ReactNode;
}

export const LocalizationProvider: React.FC<LocalizationProviderProps> = ({ children }) => {
  const [language, setLanguage] = useLocalStorage<Language>('language', 'en');
  const [translations, setTranslations] = useLocalStorage('translations', defaultTranslations);

  const t = useCallback((key: TranslationKey, fallback?: string) => {
    const translation = translations[language]?.[key] || translations['en'][key];
    return translation || fallback || key as string;
  }, [language, translations]);

  const updateTranslation = (key: TranslationKey, value: string) => {
    setTranslations(prev => ({
        ...prev,
        en: {
            ...prev.en,
            [key]: value
        }
    }));
  };

  const value = useMemo(() => ({ language, setLanguage, t, translations, updateTranslation }), [language, setLanguage, t, translations, updateTranslation]);

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
};

export const useLocalization = () => {
  const context = useContext(LocalizationContext);
  if (context === undefined) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};