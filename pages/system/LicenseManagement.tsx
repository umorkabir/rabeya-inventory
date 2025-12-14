import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { License } from '../../types';
import Icon from '../../components/Icon';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';
import Tooltip from '../../components/common/Tooltip';

const LicenseManagement: React.FC = () => {
    const { licenses, addLicense, updateLicense } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [customerName, setCustomerName] = useState('');
    const [expiresAt, setExpiresAt] = useState('');
    const [generatedKey, setGeneratedKey] = useState<string | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [licenseToRevoke, setLicenseToRevoke] = useState<License | null>(null);

    const generateRandomKey = () => {
        const segments = [
            Math.random().toString(36).substring(2, 6),
            Math.random().toString(36).substring(2, 6),
            Math.random().toString(36).substring(2, 6),
            Math.random().toString(36).substring(2, 6),
        ];
        return `RMC-${segments.join('-').toUpperCase()}`;
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerName || !expiresAt) {
            addNotification('Please provide a customer name and expiry date.', 'warning');
            return;
        }

        const newKey = generateRandomKey();
        const newLicense: Omit<License, 'id'> = {
            key: newKey,
            customerName,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(expiresAt).toISOString(),
            status: 'active',
        };
        
        await addLicense(newLicense);
        setGeneratedKey(newKey);
        setCustomerName('');
        setExpiresAt('');
        addNotification('New license generated successfully!', 'success');
    };

    const handleCopyToClipboard = () => {
        if (generatedKey) {
            navigator.clipboard.writeText(generatedKey);
            addNotification('License key copied to clipboard.', 'info');
        }
    };

    const handleRevokeClick = (license: License) => {
        setLicenseToRevoke(license);
        setIsConfirmOpen(true);
    };

    const handleConfirmRevoke = () => {
        if (licenseToRevoke) {
            updateLicense({ ...licenseToRevoke, status: 'revoked' });
            addNotification(`License for ${licenseToRevoke.customerName} has been revoked.`, 'success');
            setIsConfirmOpen(false);
            setLicenseToRevoke(null);
        }
    };
    
    const getStatusBadge = (license: License) => {
        const now = new Date();
        const expiry = new Date(license.expiresAt);
        let status = license.status;
        if (status === 'active' && now > expiry) {
            status = 'expired';
        }
        
        const styles = {
            active: 'bg-accent/10 text-accent',
            revoked: 'bg-danger/10 text-danger',
            expired: 'bg-warning/10 text-warning',
        };
        return <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">License Management</h1>
                <p className="mt-1 text-text-secondary">Generate and manage software license keys.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <Card className="p-6">
                        <h2 className="text-xl font-semibold mb-4">Generate New License</h2>
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div>
                                <label htmlFor="customerName" className="block text-sm font-medium">Customer Name</label>
                                <input type="text" id="customerName" value={customerName} onChange={e => setCustomerName(e.target.value)} className="form-input" required />
                            </div>
                             <div>
                                <label htmlFor="expiresAt" className="block text-sm font-medium">Expires At</label>
                                <input type="date" id="expiresAt" value={expiresAt} onChange={e => setExpiresAt(e.target.value)} className="form-input" required />
                            </div>
                            <button type="submit" className="btn btn-primary w-full">Generate Key</button>
                        </form>
                        {generatedKey && (
                            <div className="mt-6 p-4 bg-subtle rounded-lg">
                                <p className="text-sm font-medium">Generated Key:</p>
                                <div className="flex items-center justify-between gap-2 mt-1">
                                    <code className="font-mono text-primary font-bold text-sm break-all">{generatedKey}</code>
                                    <Tooltip text="Copy to clipboard" position="top">
                                        <button onClick={handleCopyToClipboard} className="p-2 rounded-full hover:bg-border">
                                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M7 3.5A1.5 1.5 0 018.5 2h3.879a1.5 1.5 0 011.06.44l3.122 3.12A1.5 1.5 0 0117 6.622V16.5a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 017 16.5v-13z" /><path d="M5 6.5A1.5 1.5 0 016.5 5h3.879a1.5 1.5 0 011.06.44l3.122 3.12A1.5 1.5 0 0115 9.622V14.5a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 015 14.5v-8z" /></svg></Icon>
                                        </button>
                                    </Tooltip>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card className="p-0">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-semibold">Active Licenses</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>License Key</th>
                                        <th className="text-center">Status</th>
                                        <th>Expires</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {licenses.map(lic => (
                                        <tr key={lic.id}>
                                            <td className="font-medium">{lic.customerName}</td>
                                            <td className="text-sm font-mono">{lic.key}</td>
                                            <td className="text-center">{getStatusBadge(lic)}</td>
                                            <td className="text-sm">{new Date(lic.expiresAt).toLocaleDateString()}</td>
                                            <td className="text-center">
                                                {lic.status === 'active' && <button onClick={() => handleRevokeClick(lic)} className="text-danger font-semibold text-sm">Revoke</button>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </div>
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmRevoke}
                title="Confirm License Revocation"
                message={<p>Are you sure you want to revoke the license for <strong>{licenseToRevoke?.customerName}</strong>? This action cannot be undone.</p>}
                confirmButtonText="Revoke License"
            />
        </div>
    );
};

export default LicenseManagement;