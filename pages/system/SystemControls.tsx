
import React from 'react';
import Card from '../../components/common/Card';
import { useDeveloperSettings } from '../../context/DeveloperSettingsContext';

const Toggle: React.FC<{
    label: string;
    description: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
    <div className="flex items-start justify-between p-4 border border-border rounded-lg">
        <div>
            <h3 className="font-semibold">{label}</h3>
            <p className="text-sm text-text-secondary">{description}</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-4">
            <input 
                type="checkbox" 
                checked={checked} 
                onChange={(e) => onChange(e.target.checked)} 
                className="sr-only peer" 
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 dark:peer-focus:ring-primary/50 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
        </label>
    </div>
);

const SystemControls: React.FC = () => {
    const {
        isMenuEditorEnabled,
        setIsMenuEditorEnabled,
        isTextEditorEnabled,
        setIsTextEditorEnabled,
        isMaintenanceModeEnabled,
        setIsMaintenanceModeEnabled,
    } = useDeveloperSettings();

    return (
        <div className="space-y-6">
             <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">Interface Controls</h2>
                <div className="space-y-4">
                    <Toggle
                        label="Enable Menu Editor"
                        description="Allows renaming, reordering, and toggling visibility of sidebar menu items."
                        checked={isMenuEditorEnabled}
                        onChange={setIsMenuEditorEnabled}
                    />
                    <Toggle
                        label="Enable UI Text Editor"
                        description="Allows real-time editing of all text strings throughout the application."
                        checked={isTextEditorEnabled}
                        onChange={setIsTextEditorEnabled}
                    />
                </div>
            </Card>

            <Card className="border-warning/50">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border text-warning">System Status</h2>
                 <div className="space-y-4">
                     <Toggle
                        label="Activate Maintenance Mode"
                        description="Displays a prominent warning banner for all non-developer users."
                        checked={isMaintenanceModeEnabled}
                        onChange={setIsMaintenanceModeEnabled}
                    />
                </div>
            </Card>
        </div>
    );
};

export default SystemControls;
