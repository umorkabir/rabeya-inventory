import React, { useState, useContext, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { DataContext } from '../../context/DataContext';
import { User } from '../../types';
import Icon from '../../components/Icon';
import { useSettings } from '../../context/SettingsContext';

interface LoginPageProps {
    onForgotPassword: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onForgotPassword }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const { login } = useAuth();
    const { users } = useContext(DataContext);
    const { settings } = useSettings();
    const passwordInputRef = useRef<HTMLInputElement>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!users) {
            setError("Data context not available.");
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            await login(identifier, password, users);
        } catch (err) {
            setError('Invalid credentials. Please try again.');
            const form = document.getElementById('login-form');
            if(form) {
                form.classList.add('animate-shake');
                setTimeout(() => form.classList.remove('animate-shake'), 820);
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleUserSelect = (user: User) => {
        setSelectedUser(user);
        setIdentifier(user.email);
        passwordInputRef.current?.focus();
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 text-text-primary">
            {/* Left Branding Panel */}
            <div className="relative hidden lg:flex flex-col justify-center items-center p-12 bg-card text-center border-r border-border">
                <div className="max-w-md">
                    <img src={settings.logoUrl} alt={`${settings.pharmacyName} Logo`} className="w-24 h-24 mx-auto mb-6" />
                    <h1 className="text-4xl font-bold tracking-wider text-text-primary font-display">{settings.pharmacyName.toUpperCase()}</h1>
                    <p className="mt-4 text-text-secondary text-lg">{settings.pharmacyBio}</p>
                </div>
            </div>
    
            {/* Right Form Panel */}
            <div className="bg-bg-primary flex flex-col justify-center p-8 sm:p-12">
                <div className="w-full max-w-md mx-auto">
                    <div className="lg:hidden text-center mb-10">
                         <h1 className="text-3xl font-bold tracking-wider font-display">{settings.pharmacyName.toUpperCase()}</h1>
                    </div>

                    <h2 className="text-3xl font-bold text-text-primary font-display">Sign In</h2>
                    <p className="mt-2 text-text-secondary">Welcome back! Please enter your details.</p>
                    
                    <div className="mt-8">
                        <p className="text-sm font-medium text-text-secondary mb-3">Quick Sign In</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {users.map(user => (
                                <button
                                    key={user.id}
                                    type="button"
                                    onClick={() => handleUserSelect(user)}
                                    className={`text-center p-3 rounded-lg transition-all duration-200 ${selectedUser?.id === user.id ? 'bg-primary/10 ring-2 ring-primary' : 'bg-subtle hover:bg-border'}`}
                                >
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.name} className="w-16 h-16 rounded-full object-cover mx-auto" />
                                    ) : (
                                        <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-2xl">{user.name.charAt(0)}</div>
                                    )}
                                    <span className="text-sm font-semibold mt-2 block truncate">{user.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <form id="login-form" onSubmit={handleLogin} className="mt-8 space-y-6">
                        <div>
                            <label htmlFor="identifier" className="block text-sm font-medium text-text-secondary mb-1.5">Email or Username</label>
                            <input
                                type="text"
                                id="identifier"
                                value={identifier}
                                onChange={(e) => {
                                    setIdentifier(e.target.value);
                                    setSelectedUser(null);
                                }}
                                className="form-input w-full"
                                placeholder="e.g., admin@test.com"
                                required
                            />
                        </div>
                        <div className="relative">
                             <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
                            <input
                                ref={passwordInputRef}
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="form-input w-full pr-10"
                                placeholder="Enter your password"
                                required
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-7 flex items-center pr-3 text-text-secondary hover:text-text-primary" aria-label="Toggle password visibility">
                                <Icon className="w-5 h-5">
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" /><path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.18l.88-1.32a1.651 1.651 0 011.515-.882H16.94a1.651 1.651 0 011.515.882l.88 1.32a1.651 1.651 0 010 1.18l-.88 1.32a1.651 1.651 0 01-1.515.882H3.06a1.651 1.651 0 01-1.515-.882l-.88-1.32zM10 15a5 5 0 100-10 5 5 0 000 10z" clipRule="evenodd" /></svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.745-1.745a10.029 10.029 0 003.3-4.38c-.35-1.02-.9-1.95-1.63-2.8-1.37-1.57-3.19-2.77-5.18-3.32a.75.75 0 00-.56.12l-2.03-2.03zM10 6.5a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                                )}
                                </Icon>
                            </button>
                        </div>

                        {error && <p className="text-sm text-danger">{error}</p>}
                        
                        <div className="flex items-center justify-end">
                            <button type="button" onClick={onForgotPassword} className="text-sm font-medium text-primary hover:underline">
                                Forgot Password?
                            </button>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn btn-primary w-full !py-3 !text-base"
                            >
                                {isLoading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;