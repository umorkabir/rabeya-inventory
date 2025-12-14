
import React from 'react';
import Card from '../../components/common/Card';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';

const ColorSlider: React.FC<{ label: string, value: number, onChange: (value: number) => void, colorClass: string }> = ({ label, value, onChange, colorClass }) => (
    <div>
        <label className="text-sm font-medium flex justify-between items-center">
            {label}
            <span className={`w-5 h-5 rounded-full ${colorClass}`}></span>
        </label>
        <input
            type="range"
            min="0"
            max="360"
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
    </div>
);

const ThemeEditor: React.FC = () => {
    const { 
        primaryHue, setPrimaryHue,
        accentHue, setAccentHue,
        dangerHue, setDangerHue,
        warningHue, setWarningHue,
        textHue, setTextHue,
        radiusValue, setRadiusValue,
        cardPaddingValue, setCardPaddingValue,
        resetTheme
    } = useTheme();

    return (
        <div className="space-y-6">
            <Card>
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-border">
                    <h2 className="text-xl font-semibold">Color Palette</h2>
                     <button onClick={resetTheme} className="btn btn-secondary">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.356 2.006 1.5 1.5 0 012.332-1.635 2.5 2.5 0 004.38-1.077l.08-.403.036-.184A.75.75 0 0113.5 10h3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-1.326a.75.75 0 01-.688-.75zM10 2.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM8.336 17.209a2.5 2.5 0 00-4.38 1.077l-.08.403-.036.184a.75.75 0 01-1.423-.464l.036-.184.08-.403a5.5 5.5 0 019.356-2.006 1.5 1.5 0 01-2.332 1.635zM10 17.5a.75.75 0 01-.75-.75v-3a.75.75 0 011.5 0v3a.75.75 0 01-.75-.75zM2.5 10a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM16.5 10a.75.75 0 01.75-.75h.75a.75.75 0 010 1.5h-.75a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon>
                        Reset to Defaults
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ColorSlider label="Primary Hue" value={primaryHue} onChange={setPrimaryHue} colorClass="bg-primary" />
                    <ColorSlider label="Accent Hue" value={accentHue} onChange={setAccentHue} colorClass="bg-accent" />
                    <ColorSlider label="Danger Hue" value={dangerHue} onChange={setDangerHue} colorClass="bg-danger" />
                    <ColorSlider label="Warning Hue" value={warningHue} onChange={setWarningHue} colorClass="bg-warning" />
                    <ColorSlider label="Text Hue" value={textHue} onChange={setTextHue} colorClass="bg-text-primary" />
                </div>
            </Card>

            <Card>
                <h2 className="text-xl font-semibold mb-4 border-b pb-4 border-border">Sizing & Spacing</h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Card Padding</label>
                        <input
                            type="range"
                            min="0.5"
                            max="3"
                            step="0.1"
                            value={cardPaddingValue}
                            onChange={(e) => setCardPaddingValue(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                        />
                         <div className="flex justify-between text-xs text-text-secondary">
                            <span>Compact (0.5rem)</span>
                            <span>{cardPaddingValue.toFixed(2)}rem</span>
                            <span>Spacious (3rem)</span>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium">Border Radius</label>
                        <input
                            type="range"
                            min="0"
                            max="2"
                            step="0.05"
                            value={radiusValue}
                            onChange={(e) => setRadiusValue(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                        />
                        <div className="flex justify-between text-xs text-text-secondary">
                            <span>Sharp (0rem)</span>
                            <span>{radiusValue.toFixed(2)}rem</span>
                            <span>Pill (2rem)</span>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ThemeEditor;
