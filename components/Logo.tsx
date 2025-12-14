import React from 'react';
import { useSettings } from '../context/SettingsContext';

interface LogoProps {
    className?: string;
    alt?: string;
}

const Logo: React.FC<LogoProps> = ({ className = 'w-10 h-10 object-contain', alt }) => {
    const { settings } = useSettings();
    const { pharmacyName } = settings;
    return (
        <img src={settings.logoUrl} alt={alt || `${pharmacyName} Logo`} className={className} />
    );
};

export default Logo;