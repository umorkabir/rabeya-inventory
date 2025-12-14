import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../Icon';
import { Product, ProductVariation } from '../../types';

interface PharmacistVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (verifierId: string, verifierName: string) => void;
  itemsToVerify: (ProductVariation & { quantity: number; productId: string; productName: string; isVerified?: boolean; medicineType: Product['medicineType']; isControlled?: boolean; })[];
}

const PharmacistVerificationModal: React.FC<PharmacistVerificationModalProps> = ({ isOpen, onClose, onSuccess, itemsToVerify }) => {
    const { verifyUserPassword } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const verifier = await verifyUserPassword(password);

        if (verifier) {
            addNotification(`Verification successful. Welcome, ${verifier.name}.`, 'success');
            onSuccess(verifier.id, verifier.name);
            setPassword('');
            onClose();
        } else {
            setError('Invalid password or insufficient permissions.');
        }
        setIsLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
            <div className="card w-full max-w-md m-4 transform transition-all animate-fade-in-up">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <Icon className="w-8 h-8 text-warning"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" /></svg></Icon>
                        <div>
                            <h2 className="text-xl font-bold">Pharmacist Verification Required</h2>
                            <p className="text-sm text-text-secondary">Enter a valid Pharmacist or Admin password to proceed.</p>
                        </div>
                    </div>
                    <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-1">
                        <Icon className="w-5 h-5">X</Icon>
                    </button>
                </div>

                <div className="mt-4 border-t border-border pt-4">
                    <p className="text-sm font-semibold mb-2">Items requiring verification:</p>
                    <ul className="text-sm space-y-1 max-h-32 overflow-y-auto">
                        {itemsToVerify.map(item => <li key={item.id}>- {item.productName} ({item.variationName})</li>)}
                    </ul>
                </div>
                
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="verifierPassword" className="block text-sm font-medium">Verifier Password</label>
                        <input
                            type="password"
                            id="verifierPassword"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-input"
                            required
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-sm text-danger">{error}</p>}
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button type="submit" disabled={isLoading} className="btn btn-primary">
                            {isLoading ? 'Verifying...' : 'Verify & Authorize'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PharmacistVerificationModal;