import React from 'react';
import { useTheme } from '../context/ThemeContext';
import Icon from './Icon';
import Tooltip from './common/Tooltip';

const ThemeSwitcher: React.FC = () => {
    const { mode, setMode } = useTheme();

    const toggleTheme = () => {
        setMode(mode === 'light' ? 'dark' : 'light');
    };

    return (
        <Tooltip text={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} position="bottom">
            <button
                onClick={toggleTheme}
                className="btn btn-ghost !p-2 relative w-12 h-7 flex items-center rounded-full bg-bg-subtle"
                aria-label="Toggle theme"
            >
                <span className={`absolute left-1 w-5 h-5 rounded-full bg-card shadow-sm flex items-center justify-center transition-transform duration-300 ease-in-out ${mode === 'dark' ? 'translate-x-5' : ''}`}>
                     <Icon className="w-3 h-3 text-yellow-500 dark:hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.455 2.164A.75.75 0 018 2.5v1.25a.75.75 0 01-1.5 0V2.5a.75.75 0 01.955-.336zM12.545 2.164a.75.75 0 01.545.836l-.25 1a.75.75 0 01-1.44-.36l.25-1a.75.75 0 01.895-.476zM3.664 4.545a.75.75 0 01.956.336l.25 1a.75.75 0 01-1.44.36l-.25-1a.75.75 0 01.484-.696zM15.455 5.336a.75.75 0 01.895.476l.25 1a.75.75 0 11-1.44.36l-.25-1a.75.75 0 01.545-.836zM3.336 9.545a.75.75 0 01.836.545l.25 1a.75.75 0 11-1.44.36l-.25-1a.75.75 0 01.604-.895zM16.336 9.545a.75.75 0 01.604.895l-.25 1a.75.75 0 11-1.44-.36l.25-1a.75.75 0 01.836-.545zM10 6.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zM8 15.25a.75.75 0 01.75.75v1.25a.75.75 0 01-1.5 0V16a.75.75 0 01.75-.75zM12 15.25a.75.75 0 01.75.75v1.25a.75.75 0 01-1.5 0V16a.75.75 0 01.75-.75zM4.545 15.664a.75.75 0 01.336-.956l1-.25a.75.75 0 01.36 1.44l-1 .25a.75.75 0 01-.696-.484zM15.336 14.709a.75.75 0 01-.696.484l-1 .25a.75.75 0 01-.36-1.44l1-.25a.75.75 0 011.056.956z" clipRule="evenodd" /></svg>
                     </Icon>
                     <Icon className="w-3 h-3 text-slate-400 hidden dark:flex">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M7.455 3.94A8.001 8.001 0 003.5 10.5c0 4.418 3.582 8 8 8s8-3.582 8-8a8.001 8.001 0 00-4.455-6.56A.75.75 0 0115.5 4.5v.06a8.001 8.001 0 00-8.045-.06z" /></svg>
                     </Icon>
                </span>
            </button>
        </Tooltip>
    );
};

export default ThemeSwitcher;