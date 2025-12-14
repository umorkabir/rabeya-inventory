import React, { useState, useContext, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

const ProfilePage: React.FC = () => {
    const { user, updateAuthUser } = useAuth();
    const { users, updateUser } = useContext(DataContext);
    const { addNotification } = useNotification();
    
    const getInitialFormState = useCallback(() => ({
        name: user?.name || '',
        avatarUrl: user?.avatarUrl || '',
    }), [user]);

    const [formState, setFormState] = useState(getInitialFormState);
    const [originalFormState, setOriginalFormState] = useState(getInitialFormState);
    const [passwordState, setPasswordState] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    
    const [isDirty, setIsDirty] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);

    useEffect(() => {
        if (user) {
            const initialState = getInitialFormState();
            setFormState(initialState);
            setOriginalFormState(initialState);
        }
    }, [user, getInitialFormState]);

    useEffect(() => {
        setIsDirty(JSON.stringify(formState) !== JSON.stringify(originalFormState));
    }, [formState, originalFormState]);
    
    const handleFileChange = (file: File | null) => {
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                addNotification('Image must be smaller than 2MB.', 'error');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                setFormState(prev => ({ ...prev, avatarUrl: e.target?.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveChanges = () => {
        if (!user) return;
        const fullUser = users.find(u => u.id === user.id);
        if (!fullUser) {
            addNotification('Could not find user to update.', 'error');
            return;
        }
        const updatedData = { name: formState.name, avatarUrl: formState.avatarUrl };
        updateUser({ ...fullUser, ...updatedData });
        updateAuthUser(updatedData);
        setOriginalFormState(formState);
        addNotification('Profile updated successfully!', 'success');
    };
    
    const handleCancelChanges = () => {
        setFormState(originalFormState);
    };

    const handlePasswordUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        // This is a mock: in a real app, you'd verify the current password on the backend.
        if (passwordState.newPassword.length < 4) {
            addNotification('New password must be at least 4 characters.', 'warning');
            return;
        }
        if (passwordState.newPassword !== passwordState.confirmNewPassword) {
            addNotification('New passwords do not match.', 'error');
            return;
        }
        if(!user) return;
        const fullUser = users.find(u => u.id === user.id);
        if (!fullUser) {
            addNotification('Could not find user to update.', 'error');
            return;
        }
        updateUser({ ...fullUser, password: passwordState.newPassword });
        addNotification('Password updated successfully!', 'success');
        setPasswordState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    if (!user) return <div className="text-center p-8">Loading user profile...</div>;

    return (
        <>
            <div className="space-y-6 max-w-4xl mx-auto">
                <header>
                    <h1 className="text-3xl font-bold">My Profile</h1>
                    <p className="mt-1 text-text-secondary">Update your personal information and change your password.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2">
                        <h3 className="text-lg font-semibold mb-4 border-b pb-2 border-border">Update Information</h3>
                        <form onSubmit={e => e.preventDefault()} className="space-y-4">
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                <div className="flex-shrink-0 relative group"
                                    onDrop={handleDrop}
                                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true); }}
                                    onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); }}
                                >
                                    {formState.avatarUrl ? (
                                        <img src={formState.avatarUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover ring-4 ring-bg-card" />
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-4xl ring-4 ring-bg-card">{formState.name.charAt(0)}</div>
                                    )}
                                    <label htmlFor="avatarUpload" className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        Change
                                    </label>
                                    <input type="file" id="avatarUpload" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
                                    {isDragOver && (
                                        <div className="absolute inset-0 bg-primary/80 rounded-full flex items-center justify-center text-white font-bold text-sm pointer-events-none">
                                            Drop image
                                        </div>
                                    )}
                                </div>
                                <div className="flex-grow w-full space-y-4">
                                    <div><label htmlFor="name" className="block text-sm font-medium">Full Name</label><input type="text" id="name" value={formState.name} onChange={e => setFormState(p => ({...p, name: e.target.value}))} className="form-input" /></div>
                                    <div><label htmlFor="email" className="block text-sm font-medium">Email Address</label><input type="email" id="email" value={user.email} disabled className="form-input bg-bg-subtle cursor-not-allowed" /></div>
                                </div>
                            </div>
                            <div className={`pt-4 text-right space-x-2 transition-opacity duration-300 ${isDirty ? 'opacity-100' : 'opacity-0'}`}>
                                <button type="button" onClick={handleCancelChanges} className="btn btn-secondary">Cancel</button>
                                <button type="button" onClick={handleSaveChanges} className="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </Card>
                    <Card>
                         <h3 className="text-lg font-semibold mb-4 border-b pb-2 border-border">Change Password</h3>
                         <form onSubmit={handlePasswordUpdate} className="space-y-4">
                            <div><label className="block text-sm font-medium">New Password</label><input type="password" value={passwordState.newPassword} onChange={e => setPasswordState(p=>({...p, newPassword: e.target.value}))} className="form-input" placeholder="Enter new password" /></div>
                            <div><label className="block text-sm font-medium">Confirm New Password</label><input type="password" value={passwordState.confirmNewPassword} onChange={e => setPasswordState(p=>({...p, confirmNewPassword: e.target.value}))} className="form-input" /></div>
                            <div className="text-right"><button type="submit" className="btn btn-primary">Change Password</button></div>
                         </form>
                    </Card>
                </div>
            </div>
        </>
    );
};

export default ProfilePage;