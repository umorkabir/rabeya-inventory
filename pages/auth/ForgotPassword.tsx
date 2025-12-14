import React from 'react';
import Icon from '../../components/Icon';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

const ForgotPasswordPage: React.FC<ForgotPasswordProps> = ({ onBackToLogin }) => {
    return (
        <div 
            className="flex items-center justify-center min-h-screen text-slate-900 dark:text-white transition-all bg-gradient-to-br from-primary-700 via-primary-800 to-slate-900"
        >
            <div className="w-full max-w-sm p-8 space-y-6 bg-black/20 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/10 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-primary/20">
                    <Icon className="h-6 w-6 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                    </Icon>
                </div>
                <h2 className="text-2xl font-bold text-white">
                    Password Recovery
                </h2>
                <p className="text-slate-300">
                    To reset your password, please contact the system administrator:
                </p>
                <div className="p-4 bg-white/10 border border-white/20 rounded-lg">
                    <p className="font-bold text-lg text-white">Umor</p>
                </div>
                <div>
                    <button
                        onClick={onBackToLogin}
                        className="w-full flex justify-center py-2.5 px-4 border border-transparent font-semibold rounded-lg text-slate-900 bg-white hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-white transition-colors"
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;