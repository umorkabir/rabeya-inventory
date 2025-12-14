
import React, { createContext, useState, useEffect, useContext, ReactNode, useMemo, useCallback } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'pink' | 'slate';
export type ThemeRadius = 'sharp' | 'rounded' | 'pill';
export type ThemeDensity = 'comfortable' | 'compact';
export type ThemeFont = 'inter' | 'poppins' | 'mono';

const COLOR_HUES: Record<ThemeColor, number> = {
    green: 150,
    purple: 260,
    orange: 30,
    red: 0,
    pink: 330,
    blue: 220,
    slate: 220,
};

const RADIUS_VALUES: Record<ThemeRadius, number> = {
    sharp: 0.25,
    rounded: 0.5,
    pill: 0.75,
};

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  theme: ThemeColor;
  setTheme: (theme: ThemeColor) => void;
  radius: ThemeRadius;
  setRadius: (radius: ThemeRadius) => void;
  density: ThemeDensity;
  setDensity: (density: ThemeDensity) => void;
  font: ThemeFont;
  setFont: (font: ThemeFont) => void;
  
  // Developer overrides
  primaryHue: number;
  setPrimaryHue: (hue: number) => void;
  accentHue: number;
  setAccentHue: (hue: number) => void;
  dangerHue: number;
  setDangerHue: (hue: number) => void;
  warningHue: number;
  setWarningHue: (hue: number) => void;
  textHue: number;
  setTextHue: (hue: number) => void;
  radiusValue: number;
  setRadiusValue: (value: number) => void;
  cardPaddingValue: number;
  setCardPaddingValue: (value: number) => void;
  
  resetTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useLocalStorage<ThemeMode>('theme-mode', 'dark');
  const [theme, _setTheme] = useLocalStorage<ThemeColor>('theme-color', 'orange');
  const [radius, _setRadius] = useLocalStorage<ThemeRadius>('theme-radius', 'rounded');
  const [density, setDensity] = useLocalStorage<ThemeDensity>('theme-density', 'comfortable');
  const [font, setFont] = useLocalStorage<ThemeFont>('theme-font', 'poppins');
  
  // Developer customizable values
  const [primaryHue, setPrimaryHue] = useLocalStorage<number>('dev-primary-hue', COLOR_HUES[theme]);
  const [accentHue, setAccentHue] = useLocalStorage<number>('dev-accent-hue', 220);
  const [dangerHue, setDangerHue] = useLocalStorage<number>('dev-danger-hue', 0);
  const [warningHue, setWarningHue] = useLocalStorage<number>('dev-warning-hue', 30);
  const [textHue, setTextHue] = useLocalStorage<number>('dev-text-hue', 220); // Default Slate
  const [radiusValue, setRadiusValue] = useLocalStorage<number>('dev-radius-value', RADIUS_VALUES[radius]);
  const [cardPaddingValue, setCardPaddingValue] = useLocalStorage<number>('dev-card-padding', 1.5);

  const setTheme = (newTheme: ThemeColor) => {
    _setTheme(newTheme);
    setPrimaryHue(COLOR_HUES[newTheme]);
  };
  
  const setRadius = (newRadius: ThemeRadius) => {
    _setRadius(newRadius);
    setRadiusValue(RADIUS_VALUES[newRadius]);
  };
  
  const resetTheme = () => {
    setTheme('orange');
    setRadius('rounded');
    setAccentHue(220);
    setDangerHue(0);
    setWarningHue(30);
    setTextHue(220);
    setCardPaddingValue(1.5);
  };

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(mode);
    root.setAttribute('data-theme', theme);
    // These are for simple presets, but we override them with more specific vars below
    root.setAttribute('data-radius', radius);
    root.setAttribute('data-density', density);
    root.setAttribute('data-font', font);

    // Apply developer overrides as CSS variables
    root.style.setProperty('--primary-hue', String(primaryHue));
    root.style.setProperty('--accent-hue', String(accentHue));
    root.style.setProperty('--danger-hue', String(dangerHue));
    root.style.setProperty('--warning-hue', String(warningHue));
    root.style.setProperty('--text-hue', String(textHue));
    root.style.setProperty('--radius', `${radiusValue}rem`);
    root.style.setProperty('--card-padding', `${cardPaddingValue}rem`);
  }, [mode, theme, radius, density, font, primaryHue, accentHue, dangerHue, warningHue, textHue, radiusValue, cardPaddingValue]);

  const value = useMemo(() => ({ 
    mode, setMode, 
    theme, setTheme,
    radius, setRadius,
    density, setDensity,
    font, setFont,
    primaryHue, setPrimaryHue,
    accentHue, setAccentHue,
    dangerHue, setDangerHue,
    warningHue, setWarningHue,
    textHue, setTextHue,
    radiusValue, setRadiusValue,
    cardPaddingValue, setCardPaddingValue,
    resetTheme,
  }), [mode, theme, radius, density, font, primaryHue, accentHue, dangerHue, warningHue, textHue, radiusValue, cardPaddingValue]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
