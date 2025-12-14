import React, { useState, useRef, useEffect } from 'react';
import Icon from '../Icon';

export interface ActionItem {
    label: string;
    onClick: () => void;
    className?: string;
    icon?: React.ReactNode;
}

interface ActionDropdownProps {
    actions: ActionItem[];
}

const ActionDropdown: React.FC<ActionDropdownProps> = ({ actions }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <div>
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="btn btn-ghost !p-2 rounded-full"
                    id="options-menu-button"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls="options-menu"
                >
                    <span className="sr-only">Open options</span>
                    <Icon className="w-5 h-5">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M10 3a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM10 8.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM11.5 15.5a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0z" />
                        </svg>
                    </Icon>
                </button>
            </div>

            {isOpen && (
                <div
                    id="options-menu"
                    className="popover-panel origin-top-right absolute right-0 mt-2 w-44 rounded-md shadow-lg z-10 animate-fade-in-up"
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="options-menu-button"
                >
                    <div className="p-1" role="none">
                        {actions.map((action, index) => {
                            const isDanger = action.className?.includes('text-danger');
                            const buttonClasses = `w-full text-left flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                                isDanger 
                                ? 'text-danger hover:bg-danger/10'
                                : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
                            }`;
                            
                            return (
                                <button
                                    key={index}
                                    onClick={() => { action.onClick(); setIsOpen(false); }}
                                    className={buttonClasses}
                                    role="menuitem"
                                >
                                    {action.icon ? (
                                        <Icon className="w-4 h-4">{action.icon}</Icon>
                                    ) : (
                                        <div className="w-4 h-4" /> // Placeholder for alignment
                                    )}
                                    {action.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActionDropdown;