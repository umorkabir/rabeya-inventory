import React, { createContext, useState, ReactNode, useMemo, useContext } from 'react';
import { User as DataUser } from '../types';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'cashier' | 'admin' | 'developer' | 'pharmacist';
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  login: (identifier: string, pass: string, users: DataUser[]) => Promise<void>;
  logout: () => void;
  updateAuthUser: (updatedData: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (identifier: string, pass: string, users: DataUser[]): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const lowerIdentifier = identifier.toLowerCase();
        const userFound = users.find(u => 
            (u.email.toLowerCase() === lowerIdentifier || u.name.toLowerCase() === lowerIdentifier || u.role.toLowerCase() === lowerIdentifier)
             && u.password === pass
        );

        if (userFound) {
          const { password, ...userToSet } = userFound;
          setUser(userToSet);
          resolve();
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 500);
    });
  };

  const logout = () => {
    setUser(null);
  };

  const updateAuthUser = (updatedData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updatedData } : null);
  };

  const value = useMemo(() => ({ user, login, logout, updateAuthUser }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};