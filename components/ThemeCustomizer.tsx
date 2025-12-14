import React, { useState, useRef, useEffect } from 'react';
import { useTheme, ThemeColor, ThemeRadius } from '../context/ThemeContext';
import Icon from './Icon';
import Tooltip from './common/Tooltip';

const THEME_COLORS: { name: ThemeColor, color: string }[] = [
    { name: 'slate', color: 'bg-slate-500' },
    { name: 'blue', color: 'bg-blue-500' },
    { name: 'green', color: 'bg-green-500' },
    { name: 'purple', color: 'bg-purple-500' },
    { name: 'orange', color: 'bg-orange-500' },
    { name: 'red', color: 'bg-red-500' },
    { name: 'pink', color: 'bg-pink-500' },
];

const RADIUS_OPTIONS: { name: ThemeRadius, label: string }[] = [
    { name: 'sharp', label: 'Sharp' },
    { name: 'rounded', label: 'Rounded' },
    { name: 'pill', label: 'Large' },
];


const ThemeCustomizer: React.FC = () => {
    const { theme, setTheme, radius, setRadius, mode, setMode } = useTheme();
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

    return (
        <div className="relative" ref={dropdownRef}>
            <Tooltip text="Customize Theme" position="bottom">
                <button onClick={() => setIsOpen(!isOpen)} className="btn btn-ghost !p-2">
                    <Icon className="w-5 h-5 text-[var(--primary)]">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M3.25 4A2.25 2.25 0 001 6.25v7.5A2.25 2.25 0 003.25 16h7.5A2.25 2.25 0 0013 13.75v-7.5A2.25 2.25 0 0010.75 4h-7.5zM19 6.25a2.25 2.25 0 00-2.25-2.25H9.92a.75.75 0 000 1.5h6.83A.75.75 0 0117.5 6.25v6.83a.75.75 0 001.5 0v-6.83z" />
                        </svg>
                    </Icon>
                </button>
            </Tooltip>
            {isOpen && (
                <div className="popover-panel absolute right-0 top-full mt-2 w-64 p-4 z-50">
                    <div className="space-y-6">
                        <div>
                            <p className="text-sm font-medium text-text-secondary mb-2">Mode</p>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <button
                                    onClick={() => setMode('light')}
                                    className={`btn w-full ${mode === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                                >
                                    <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.455 2.164A.75.75 0 018 2.5v1.25a.75.75 0 01-1.5 0V2.5a.75.75 0 01.955-.336zM12.545 2.164a.75.75 0 01.545.836l-.25 1a.75.75 0 01-1.44-.36l.25-1a.75.75 0 01.895-.476zM3.664 4.545a.75.75 0 01.956.336l.25 1a.75.75 0 01-1.44.36l-.25-1a.75.75 0 01.484-.696zM15.455 5.336a.75.75 0 01.895.476l.25 1a.75.75 0 11-1.44.36l-.25-1a.75.75 0 01.545-.836zM3.336 9.545a.75.75 0 01.836.545l.25 1a.75.75 0 11-1.44.36l-.25-1a.75.75 0 01.604-.895zM16.336 9.545a.75.75 0 01.604.895l-.25 1a.75.75 0 11-1.44-.36l.25-1a.75.75 0 01.836-.545zM10 6.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zM8 15.25a.75.75 0 01.75.75v1.25a.75.75 0 01-1.5 0V16a.75.75 0 01.75-.75zM12 15.25a.75.75 0 01.75.75v1.25a.75.75 0 01-1.5 0V16a.75.75 0 01.75-.75zM4.545 15.664a.75.75 0 01.336-.956l1-.25a.75.75 0 01.36 1.44l-1 .25a.75.75 0 01-.696-.484zM15.336 14.709a.75.75 0 01-.696.484l-1 .25a.75.75 0 01-.36-1.44l1-.25a.75.75 0 011.056.956z" clipRule="evenodd" /></svg></Icon>
                                    Light
                                </button>
                                <button
                                    onClick={() => setMode('dark')}
                                    className={`btn w-full ${mode === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                                >
                                     <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M7.455 3.94A8.001 8.001 0 003.5 10.5c0 4.418 3.582 8 8 8s8-3.582 8-8a8.001 8.001 0 00-4.455-6.56A.75.75 0 0115.5 4.5v.06a8.001 8.001 0 00-8.045-.06z" /></svg></Icon>
                                    Dark
                                </button>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-text-secondary mb-2">Color</p>
                            <div className="grid grid-cols-7 gap-2">
                                {THEME_COLORS.map(({ name, color }) => (
                                    <button key={name} onClick={() => setTheme(name)} className={`w-7 h-7 rounded-full ${color} flex items-center justify-center`}>
                                        {theme === name && <div className="w-3 h-3 rounded-full bg-white ring-1 ring-inset ring-black/20"></div>}
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div>
                            <p className="text-sm font-medium text-text-secondary mb-2">Radius</p>
                             <div className="grid grid-cols-3 gap-2 text-sm">
                                {RADIUS_OPTIONS.map(({ name, label }) => (
                                     <button
                                        key={name}
                                        onClick={() => setRadius(name)}
                                        className={`btn w-full !text-xs !py-1.5 ${radius === name ? 'btn-primary' : 'btn-secondary'}`}
                                    >
                                        {label}
                                    </button>
                                ))}
                             </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThemeCustomizer;