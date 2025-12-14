import React, { useState } from 'react';
import Icon from '../Icon';

interface StripePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
}

const StripePaymentModal: React.FC<StripePaymentModalProps> = ({ isOpen, onClose, onSuccess, amount }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');

    // Simulate API call to Stripe
    setTimeout(() => {
        // Simulate a successful payment
        setIsProcessing(false);
        onSuccess();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true">
      <div className="card w-full max-w-md m-4 transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Process Card Payment</h2>
          <button onClick={onClose} aria-label="Close" className="btn btn-ghost !p-1"><Icon className="w-5 h-5">X</Icon></button>
        </div>
        
        <form onSubmit={handlePayment} className="space-y-4">
            <div>
                <label className="text-sm font-medium">Cardholder Name</label>
                <input type="text" className="form-input" placeholder="John Doe" required />
            </div>
            <div>
                <label className="text-sm font-medium">Card Number</label>
                <input type="text" className="form-input" placeholder="0000 0000 0000 0000" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-sm font-medium">Expiry Date</label>
                    <input type="text" className="form-input" placeholder="MM / YY" required />
                </div>
                 <div>
                    <label className="text-sm font-medium">CVC</label>
                    <input type="text" className="form-input" placeholder="123" required />
                </div>
            </div>
             {error && <p className="text-sm text-danger">{error}</p>}
            <div className="mt-6">
                <button type="submit" disabled={isProcessing} className="btn btn-primary w-full !py-3">
                    {isProcessing ? 'Processing...' : `Pay ${amount.toFixed(2)}`}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default StripePaymentModal;