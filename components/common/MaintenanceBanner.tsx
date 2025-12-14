import React from 'react';
import { useDeveloperSettings } from '../../context/DeveloperSettingsContext';
import { useAuth } from '../../context/AuthContext';
import Icon from '../Icon';

const MaintenanceBanner: React.FC = () => {
    const { isMaintenanceModeEnabled } = useDeveloperSettings();
    const { user } = useAuth();

    if (!isMaintenanceModeEnabled || user?.role === 'developer') {
        return null;
    }

    return (
        <div 
            className="fixed top-0 left-0 right-0 z-[100] h-10 bg-yellow-400 text-yellow-900 flex items-center justify-center text-sm font-bold shadow-lg overflow-hidden"
            style={{
                backgroundImage: 'linear-gradient(45deg, rgba(0,0,0,0.1) 25%, transparent 25%, transparent 50%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.1) 75%, transparent 75%, transparent)',
                backgroundSize: '40px 40px'
            }}
        >
            <div className="flex items-center gap-2 animate-pulse">
                <Icon className="w-5 h-5">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                </Icon>
                SYSTEM UNDER DEVELOPER MAINTENANCE. PLEASE PROCEED WITH CAUTION.
            </div>
        </div>
    );
};

export default MaintenanceBanner;
