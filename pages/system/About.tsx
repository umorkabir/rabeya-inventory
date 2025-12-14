
import React, { useState } from 'react';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import Icon from '../../components/Icon';
import { APP_VERSION, DATA_VERSION, BUILD_DATE } from '../../config/version';

const About: React.FC = () => {
    const { settings } = useSettings();
    const [isChecking, setIsChecking] = useState(false);
    const [updateStatus, setUpdateStatus] = useState<'idle' | 'up-to-date' | 'update-available'>('idle');

    const handleCheckForUpdates = () => {
        setIsChecking(true);
        // Simulate a network check
        setTimeout(() => {
            setIsChecking(false);
            setUpdateStatus('up-to-date');
        }, 1500);
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <Card className="text-center p-8">
                <div className="flex justify-center mb-6">
                    {settings.logoUrl ? (
                         <img src={settings.logoUrl} alt="Logo" className="w-24 h-24 object-contain" />
                    ) : (
                         <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                             <Icon className="w-12 h-12"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6h1.5m-1.5 3h1.5m-1.5 3h1.5M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg></Icon>
                         </div>
                    )}
                </div>
                <h1 className="text-3xl font-bold text-text-primary">{settings.pharmacyName} POS</h1>
                <p className="text-text-secondary mt-2">Version {APP_VERSION} (Build {BUILD_DATE})</p>
                <div className="mt-8">
                    {updateStatus === 'idle' && (
                        <button onClick={handleCheckForUpdates} disabled={isChecking} className="btn btn-primary px-8">
                            {isChecking ? 'Checking...' : 'Check for Updates'}
                        </button>
                    )}
                    
                    {updateStatus === 'up-to-date' && (
                        <div className="inline-flex flex-col items-center animate-fade-in-up">
                            <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-4 py-2 rounded-full flex items-center gap-2 font-medium">
                                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" /></svg></Icon>
                                You are up to date!
                            </div>
                            <button onClick={() => setUpdateStatus('idle')} className="text-sm text-text-secondary mt-4 hover:underline">Check again</button>
                        </div>
                    )}

                     {updateStatus === 'update-available' && (
                        <div className="inline-flex flex-col items-center animate-fade-in-up">
                             <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full flex items-center gap-2 font-medium mb-4">
                                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v4.59L7.3 9.24a.75.75 0 00-1.1 1.02l3.25 3.5a.75.75 0 001.1 0l3.25-3.5a.75.75 0 10-1.1-1.02l-1.95 2.1V6.75z" clipRule="evenodd" /></svg></Icon>
                                Update Available
                            </div>
                            <button onClick={() => window.location.reload()} className="btn btn-primary px-8">Refresh to Update</button>
                        </div>
                    )}
                </div>
            </Card>

            <Card>
                <h2 className="text-lg font-semibold mb-4 border-b pb-2 border-border">System Information</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-text-secondary">Application Version</div>
                    <div className="font-mono text-right">{APP_VERSION}</div>
                    
                    <div className="text-text-secondary">Data Schema Version</div>
                    <div className="font-mono text-right">{DATA_VERSION}</div>
                    
                    <div className="text-text-secondary">Build Date</div>
                    <div className="font-mono text-right">{BUILD_DATE}</div>
                    
                    <div className="text-text-secondary">Platform</div>
                    <div className="font-mono text-right">{navigator.platform}</div>
                    
                    <div className="text-text-secondary">Browser</div>
                    <div className="font-mono text-right">{navigator.userAgent.split(' ').slice(-1)[0]}</div>
                </div>
            </Card>
        </div>
    );
};

export default About;
