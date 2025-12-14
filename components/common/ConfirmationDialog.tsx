import React, { useState, useEffect } from 'react';
import Icon from '../Icon';
import { useLocalization } from '../../context/LocalizationContext';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmButtonText?: string;
  type?: 'default' | 'danger' | 'warning';
  confirmationPhrase?: string;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmButtonText = 'Confirm',
  type = 'danger',
  confirmationPhrase
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationInput, setConfirmationInput] = useState('');
  const { t } = useLocalization();

  // Reset input when modal opens
  useEffect(() => {
    if (isOpen) {
      setConfirmationInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } catch (e) {
      console.error("Confirmation action failed", e);
    } finally {
      setIsLoading(false);
      // Parent is responsible for closing the modal
    }
  };

  const isConfirmationMatched = !confirmationPhrase || confirmationInput.toLowerCase() === confirmationPhrase.toLowerCase();

  const ICONS: Record<NonNullable<ConfirmationDialogProps['type']>, React.ReactNode> = {
    danger: (
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10">
        <Icon className="w-6 h-6 text-danger"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg></Icon>
      </div>
    ),
    warning: (
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning/10">
        <Icon className="w-6 h-6 text-warning"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg></Icon>
      </div>
    ),
    default: (
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <Icon className="w-6 h-6 text-primary"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg></Icon>
      </div>
    )
  };

  const BUTTON_CLASSES: Record<NonNullable<ConfirmationDialogProps['type']>, string> = {
    danger: 'btn-danger',
    warning: 'btn-warning',
    default: 'btn-primary'
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
      <div className="card bg-card p-6 w-full max-w-md m-4 transform transition-all animate-fade-in-up text-center">
        {ICONS[type]}
        <h2 className="text-xl font-bold mt-4">{title}</h2>
        <div className="mt-2 text-sm text-text-secondary">
          {message}
        </div>

        {confirmationPhrase && (
          <div className="mt-4 text-left">
            <label htmlFor="confirmation-input" className="block text-sm font-medium">
              To confirm, type "<strong className="text-text-primary">{confirmationPhrase}</strong>" in the box below.
            </label>
            <input
              id="confirmation-input"
              type="text"
              value={confirmationInput}
              onChange={(e) => setConfirmationInput(e.target.value)}
              className="form-input mt-1"
              autoFocus
            />
          </div>
        )}

        <div className="mt-6 flex justify-center space-x-3">
          <button onClick={onClose} disabled={isLoading} className="btn btn-secondary w-full">
            {t('cancel')}
          </button>
          <button onClick={handleConfirm} disabled={isLoading || !isConfirmationMatched} className={`btn ${BUTTON_CLASSES[type]} w-full`}>
            {isLoading ? (
                <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Processing...
                </div>
            ) : confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;