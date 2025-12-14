import React, { useContext, useState, useRef } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../../components/Icon';

const MAX_STORAGE_GB = 20;
const MAX_STORAGE_BYTES = MAX_STORAGE_GB * 1024 * 1024 * 1024;

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};


const Storage: React.FC = () => {
    const dataContext = useContext(DataContext);
    const { addNotification } = useNotification();
    const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
    const [isImportConfirmOpen, setIsImportConfirmOpen] = useState(false);
    const [importedData, setImportedData] = useState<any | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!dataContext) {
        return <div>Loading...</div>;
    }
    
    const { resetData, importData, ...allData } = dataContext;

    const dataCounts = {
        Users: allData.users.length,
        Products: allData.products.length,
        Customers: allData.customers.length,
        Sales: allData.sales.length,
        Purchases: allData.purchases.length,
        Suppliers: allData.suppliers.length,
        Expenses: allData.expenses.length,
    };

    const currentUsageBytes = new Blob([JSON.stringify(allData)]).size;
    const usagePercentage = (currentUsageBytes / MAX_STORAGE_BYTES) * 100;

    const handleExport = () => {
        const { resetData, importData, ...exportableData } = dataContext;
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(exportableData, null, 2))}`;
        const link = document.createElement("a");
        link.href = jsonString;
        link.download = `rabeya-pharma-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        addNotification('Data export started successfully.', 'success');
    };
    
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') throw new Error("Failed to read file.");
                const data = JSON.parse(text);
                setImportedData(data);
                setIsImportConfirmOpen(true);
            } catch (error) {
                addNotification('Invalid JSON file. Please select a valid backup file.', 'error');
            }
        };
        reader.onerror = () => addNotification('Failed to read the file.', 'error');
        reader.readAsText(file);
        if (event.target) event.target.value = ''; // Reset input
    };

    const handleConfirmImport = async () => {
        if (!importedData) return;
        const result = await importData(importedData);
        if (result.success) {
            addNotification(result.message || 'Data imported successfully! The page will now reload.', 'success');
            setTimeout(() => window.location.reload(), 2000);
        } else {
            addNotification(result.message || 'Failed to import data.', 'error');
        }
        setIsImportConfirmOpen(false);
        setImportedData(null);
    };
    
    const handleReset = () => setIsResetConfirmOpen(true);
    
    const handleConfirmReset = () => {
        resetData();
        setIsResetConfirmOpen(false);
        addNotification('Application data has been reset.', 'success');
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">Storage & Data Management</h1>
                <p className="mt-1 text-text-secondary">
                    Manage your application's data backups and storage.
                </p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <h2 className="text-xl font-semibold mb-4">Local Backup & Restore</h2>
                        <div className="space-y-3">
                            <button onClick={handleExport} className="w-full text-left flex items-center p-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow">
                                <Icon className="w-5 h-5 mr-3"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v4.59L7.3 9.24a.75.75 0 00-1.1 1.02l3.25 3.5a.75.75 0 001.1 0l3.25-3.5a.75.75 0 10-1.1-1.02l-1.95 2.1V6.75z" clipRule="evenodd" /></svg></Icon>
                                <span>Export All Data</span>
                            </button>
                            <button onClick={() => fileInputRef.current?.click()} className="w-full text-left flex items-center p-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-colors shadow">
                                <Icon className="w-5 h-5 mr-3"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.25 13.25a.75.75 0 001.5 0V4.636l2.158 2.159a.75.75 0 001.06-1.06l-3.5-3.5a.75.75 0 00-1.06 0l-3.5 3.5a.75.75 0 101.06 1.06l2.158-2.159v8.614z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg></Icon>
                                <span>Import Data from File</span>
                            </button>
                            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleFileSelect} />
                        </div>
                    </Card>

                    <Card>
                        <h2 className="text-xl font-semibold mb-4">Cloud Backup Guide</h2>
                        <div className="prose prose-sm dark:prose-invert text-slate-600 dark:text-slate-400">
                            <ol className="pl-5 space-y-1 list-decimal">
                                <li>Click <strong>Export All Data</strong> to download a backup file.</li>
                                <li>Upload this file to a cloud service (e.g., Google Drive, Dropbox).</li>
                                <li>To restore, use <strong>Import Data from File</strong>.</li>
                            </ol>
                            <p className="text-xs mt-2">Regular backups are highly recommended.</p>
                        </div>
                    </Card>

                    <Card>
                        <h2 className="text-xl font-semibold mb-4 text-danger-600 dark:text-danger-400">Danger Zone</h2>
                        <button onClick={handleReset} className="w-full text-left flex items-center p-3 rounded-lg bg-danger-600 hover:bg-danger-700 text-white transition-colors shadow">
                           <Icon className="w-5 h-5 mr-3"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.22 5.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 010-1.06z" clipRule="evenodd" /></svg></Icon>
                            <span>Reset Application Data</span>
                        </button>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                     <Card>
                        <h2 className="text-xl font-semibold mb-4">Storage Usage</h2>
                        <div className="w-full bg-subtle rounded-full h-4">
                            <div className="bg-primary h-4 rounded-full" style={{ width: `${Math.min(usagePercentage, 100)}%` }}></div>
                        </div>
                        <div className="flex justify-between mt-2 text-sm font-medium text-text-secondary">
                            <span>{formatBytes(currentUsageBytes)} Used</span>
                            <span>Limit: {MAX_STORAGE_GB} GB</span>
                        </div>
                        
                        <h2 className="text-xl font-semibold mt-6 mb-4">Record Breakdown</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {Object.entries(dataCounts).map(([name, count]) => (
                                <div key={name} className="p-3 bg-subtle rounded-lg">
                                    <p className="text-sm font-medium text-text-secondary">{name}</p>
                                    <p className="text-2xl font-bold text-text-primary">{count}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
            
             <ConfirmationDialog
                isOpen={isResetConfirmOpen}
                onClose={() => setIsResetConfirmOpen(false)}
                onConfirm={handleConfirmReset}
                title="Confirm Data Reset"
                message={<><p className="font-bold text-danger-500">This is a destructive action!</p><p className="mt-2">Are you sure you want to reset all data? This cannot be undone.</p></>}
                confirmButtonText="Yes, Reset Data"
            />
            <ConfirmationDialog
                isOpen={isImportConfirmOpen}
                onClose={() => setIsImportConfirmOpen(false)}
                onConfirm={handleConfirmImport}
                title="Confirm Data Import"
                message={<><p className="font-bold text-danger-500">This will overwrite all current data!</p><p className="mt-2">Are you sure you want to import from this file? All existing data will be replaced. This action cannot be undone.</p></>}
                confirmButtonText="Yes, Import and Overwrite"
            />
        </div>
    );
};

export default Storage;