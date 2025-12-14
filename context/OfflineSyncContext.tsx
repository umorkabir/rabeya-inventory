import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { DataContext } from './DataContext';
import { OfflineAction, User } from '../types';
import { useNotification } from './NotificationContext';
import * as api from '../services/api';
import { useAuth } from './AuthContext';

interface OfflineSyncContextType {
  queueAction: (action: OfflineAction) => void;
  offlineQueue: OfflineAction[];
  isSyncing: boolean;
}

export const OfflineSyncContext = createContext<OfflineSyncContextType>({} as OfflineSyncContextType);

const useOnlineStatus = () => {
    const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);
    return isOnline;
};

export const OfflineSyncProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [offlineQueue, setOfflineQueue] = useLocalStorage<OfflineAction[]>('offline-queue', []);
    const [isSyncing, setIsSyncing] = useState(false);
    const isOnline = useOnlineStatus();
    const dataContext = useContext(DataContext);
    const { user } = useAuth();
    const { addNotification } = useNotification();

    const queueAction = (action: OfflineAction) => {
        setOfflineQueue(prev => [...prev, action]);
    };
    
    const processQueue = useCallback(async () => {
        if (isSyncing || offlineQueue.length === 0 || !dataContext || !user) return;

        setIsSyncing(true);
        addNotification(`Syncing ${offlineQueue.length} offline transaction(s)...`, 'info');
        
        const queueToProcess = [...offlineQueue];
        let successfulSyncs = 0;

        for (const action of queueToProcess) {
            try {
                if (action.type === 'addSale') {
                    const { offlineId, ...saleData } = action.payload;
                    await api.addSale(saleData, user as User);
                }
                successfulSyncs++;
            } catch (error) {
                console.error('Failed to sync action:', action, error);
                addNotification(`Failed to sync an offline sale.`, 'error');
                break; 
            }
        }
        
        if(successfulSyncs > 0) {
            setOfflineQueue(prev => prev.slice(successfulSyncs));
            addNotification(`Successfully synced ${successfulSyncs} offline transaction(s). Refreshing data...`, 'success');
            // Reload all data from "source of truth" after syncing
            await dataContext.reloadData();
        }

        setIsSyncing(false);

    }, [offlineQueue, setOfflineQueue, isSyncing, dataContext, addNotification, user]);
    
    useEffect(() => {
        if (isOnline && offlineQueue.length > 0) {
            processQueue();
        }
    }, [isOnline, offlineQueue.length, processQueue]);

    return (
        <OfflineSyncContext.Provider value={{ queueAction, offlineQueue, isSyncing }}>
            {children}
        </OfflineSyncContext.Provider>
    );
};

export const useOfflineSync = () => {
    const context = useContext(OfflineSyncContext);
    if (!context) {
        throw new Error('useOfflineSync must be used within an OfflineSyncProvider');
    }
    return context;
};

export const useIsOnline = useOnlineStatus;
