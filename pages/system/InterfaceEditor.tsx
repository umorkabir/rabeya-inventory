import React, { useState, useContext, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card';
import { useLocalization, TranslationKey } from '../../context/LocalizationContext';
import { DataContext } from '../../context/DataContext';
import { NavGroupConfig, NavItemConfig } from '../../types';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../../components/Icon';
import { useDeveloperSettings } from '../../context/DeveloperSettingsContext';

const TabButton: React.FC<{ label: string, active: boolean, onClick: () => void, disabled?: boolean }> = ({ label, active, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            active
            ? 'bg-card border-b-0 border-t border-x border-border text-primary'
            : 'bg-transparent text-text-secondary hover:bg-subtle disabled:text-text-secondary/50'
        }`}
    >
        {label}
    </button>
);

const useDebouncedCallback = (callback: (...args: any[]) => void, delay: number) => {
    const timeoutRef = React.useRef<number | null>(null);
    return (...args: any[]) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
            callback(...args);
        }, delay);
    };
};

// UI Text Editor Component
const TextEditor: React.FC = () => {
    const { translations, updateTranslation } = useLocalization();
    const [filter, setFilter] = useState('');

    const debouncedUpdate = useDebouncedCallback((key: TranslationKey, value: string) => {
        updateTranslation(key, value);
    }, 300);
    
    const translationEntries = Object.entries(translations.en).filter(([key]) => key.toLowerCase().includes(filter.toLowerCase()));

    return (
        <Card>
            <input 
                type="text"
                placeholder="Search for text keys..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="form-input mb-4"
            />
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {translationEntries.map(([key, value]) => (
                    <div key={key} className="grid grid-cols-1 md:grid-cols-2 gap-2 items-center">
                        <label htmlFor={key} className="text-sm font-mono text-text-secondary truncate">{key}</label>
                        <input
                            type="text"
                            id={key}
                            defaultValue={value}
                            onChange={(e) => debouncedUpdate(key as TranslationKey, e.target.value)}
                            className="form-input !py-1"
                        />
                    </div>
                ))}
            </div>
        </Card>
    );
};


// Menu Editor Component
const MenuEditor: React.FC = () => {
    const { navConfig, updateNavConfig } = useContext(DataContext);
    const [localConfig, setLocalConfig] = useState<NavGroupConfig[]>(navConfig);
    const { addNotification } = useNotification();

    useEffect(() => {
        setLocalConfig(navConfig);
    }, [navConfig]);

    const handleGroupChange = (groupId: string, field: keyof NavGroupConfig, value: any) => {
        setLocalConfig(prev => prev.map(group => group.id === groupId ? { ...group, [field]: value } : group));
    };

    const handleItemChange = (groupId: string, itemId: string, field: keyof NavItemConfig, value: any) => {
        setLocalConfig(prev => prev.map(group => {
            if (group.id === groupId) {
                return {
                    ...group,
                    children: group.children.map(item => item.id === itemId ? { ...item, [field]: value } : item)
                };
            }
            return group;
        }));
    };
    
    const handleSave = () => {
        updateNavConfig(localConfig);
        addNotification('Menu configuration saved!', 'success');
    };

    return (
        <Card>
             <div className="flex justify-end mb-4">
                <button onClick={handleSave} className="btn btn-primary">Save Menu Changes</button>
            </div>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {localConfig.map(group => (
                    <div key={group.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center gap-4 mb-4">
                            <input 
                                value={group.title} 
                                onChange={(e) => handleGroupChange(group.id, 'title', e.target.value)}
                                className="form-input font-semibold flex-grow"
                            />
                            <label className="flex items-center text-sm gap-2">
                                <input 
                                    type="checkbox" 
                                    checked={group.isVisible} 
                                    onChange={(e) => handleGroupChange(group.id, 'isVisible', e.target.checked)}
                                    className="form-checkbox"
                                />
                                Visible
                            </label>
                        </div>
                        <div className="space-y-2 pl-6">
                            {group.children.map(item => (
                                <div key={item.id} className="flex items-center gap-4">
                                    <input 
                                        value={item.label} 
                                        onChange={(e) => handleItemChange(group.id, item.id, 'label', e.target.value)}
                                        className="form-input !py-1 flex-grow"
                                    />
                                    <label className="flex items-center text-sm gap-2">
                                        <input 
                                            type="checkbox" 
                                            checked={item.isVisible} 
                                            onChange={(e) => handleItemChange(group.id, item.id, 'isVisible', e.target.checked)}
                                            className="form-checkbox"
                                        />
                                        Visible
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const DisabledFeature: React.FC<{ featureName: string }> = ({ featureName }) => (
    <Card>
        <div className="text-center p-8">
            <h3 className="text-lg font-semibold">{featureName} Disabled</h3>
            <p className="text-text-secondary mt-2">This feature is currently turned off. You can enable it in Developer Tools {'>'} System Controls.</p>
        </div>
    </Card>
);

const InterfaceEditor: React.FC = () => {
    const { isMenuEditorEnabled, isTextEditorEnabled } = useDeveloperSettings();
    const [activeTab, setActiveTab] = useState<'menu' | 'text'>('menu');

     useEffect(() => {
        if (!isMenuEditorEnabled && isTextEditorEnabled) {
            setActiveTab('text');
        } else if (isMenuEditorEnabled) {
            setActiveTab('menu');
        }
    }, [isMenuEditorEnabled, isTextEditorEnabled]);


    return (
        <div className="space-y-4">
            <div className="border-b border-border -mb-px">
                <TabButton label="Menu Editor" active={activeTab === 'menu'} onClick={() => setActiveTab('menu')} disabled={!isMenuEditorEnabled} />
                <TabButton label="UI Text Editor" active={activeTab === 'text'} onClick={() => setActiveTab('text')} disabled={!isTextEditorEnabled} />
            </div>

            {activeTab === 'menu' && (isMenuEditorEnabled ? <MenuEditor /> : <DisabledFeature featureName="Menu Editor" />)}
            {activeTab === 'text' && (isTextEditorEnabled ? <TextEditor /> : <DisabledFeature featureName="UI Text Editor" />)}
        </div>
    );
};

export default InterfaceEditor;