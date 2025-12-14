
import React, { useState, useContext, useEffect, useCallback } from 'react';
import Card from '../../../components/common/Card';
import { useAuth } from '../../../context/AuthContext';
import { DataContext } from '../../../context/DataContext';
import { useNotification } from '../../../context/NotificationContext';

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
        <div className="space-y-6">
            <Card>
                <div className="flex justify-between items-start mb-6 pb-4 border-b border-border">
                    <h2 className="text-xl font-semibold">Personal Information</h2>
                    {isDirty && (
                        <div className="flex items-center gap-2">
                            <button type="button" onClick={handleCancelChanges} className="btn btn-secondary">Cancel</button>
                            <button type="button" onClick={handleSaveChanges} className="btn btn-primary">Save Changes</button>
                        </div>
                    )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 flex flex-col items-center"
                        onDrop={handleDrop}
                        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true); }}
                        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(false); }}
                    >
                        <div className="relative group">
                            {formState.avatarUrl ? (
                                <img src={formState.avatarUrl} alt="Profile" className="w-32 h-32 rounded-full object-cover ring-4 ring-bg-card" />
                            ) : (
                                <div className="w-32 h-32 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-5xl ring-4 ring-bg-card">{formState.name.charAt(0)}</div>
                            )}
                             <label htmlFor="avatarUpload" className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 5H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                <span className="text-xs mt-1">Change</span>
                            </label>
                            <input type="file" id="avatarUpload" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
                            {isDragOver && <div className="absolute inset-0 bg-primary/80 rounded-full flex items-center justify-center text-white font-bold text-sm pointer-events-none">Drop Image</div>}
                        </div>
                        <p className="text-xs text-text-secondary mt-2 text-center">JPG or PNG, up to 2MB.</p>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div><label htmlFor="name" className="block text-sm font-medium">Full Name</label><input type="text" id="name" value={formState.name} onChange={e => setFormState(p => ({...p, name: e.target.value}))} className="form-input" /></div>
                        <div><label htmlFor="email" className="block text-sm font-medium">Email Address</label><input type="email" id="email" value={user.email} disabled className="form-input bg-bg-subtle cursor-not-allowed" /></div>
                        <div><label className="block text-sm font-medium">Role</label><input type="text" value={user.role} disabled className="form-input bg-bg-subtle cursor-not-allowed capitalize" /></div>
                    </div>
                </div>
            </Card>

            <Card>
                 <h2 className="text-xl font-semibold mb-4 border-b pb-2 border-border">Change Password</h2>
                 <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-sm">
                    <div><label className="block text-sm font-medium">New Password</label><input type="password" value={passwordState.newPassword} onChange={e => setPasswordState(p=>({...p, newPassword: e.target.value}))} className="form-input" placeholder="Enter new password" /></div>
                    <div><label className="block text-sm font-medium">Confirm New Password</label><input type="password" value={passwordState.confirmNewPassword} onChange={e => setPasswordState(p=>({...p, confirmNewPassword: e.target.value}))} className="form-input" /></div>
                    <div className="text-right"><button type="submit" className="btn btn-primary">Change Password</button></div>
                 </form>
            </Card>
        </div>
    );
};

export default ProfilePage;
