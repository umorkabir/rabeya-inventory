import React from 'react';
import Icon from '../Icon';
import Tooltip from './Tooltip';
import { useIsOnline, useOfflineSync } from '../../context/OfflineSyncContext';

const OfflineIndicator: React.FC = () => {
  const isOnline = useIsOnline();
  const { offlineQueue } = useOfflineSync();

  if (isOnline) {
    return null;
  }

  const tooltipText = offlineQueue.length > 0 
    ? `You are offline. ${offlineQueue.length} transaction(s) are queued to sync.`
    : "You are currently offline. Some features may be unavailable.";

  return (
    <Tooltip text={tooltipText} position="bottom">
        <div className="flex items-center p-2 rounded-full text-warning-700 dark:text-warning-300 bg-warning-100 dark:bg-warning-500/20 relative">
            <Icon className="w-5 h-5">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.323 2.276a.75.75 0 00-1.06-.21l-7.25 5.5a.75.75 0 00.174 1.284l4.237.848 1.43-1.43a.75.75 0 011.06 0l2.5 2.5a.75.75 0 010 1.06l-2.828 2.829-1.43-1.43-.848 4.237a.75.75 0 001.284.174l5.5-7.25a.75.75 0 00-.21-1.06l-4.01-4.01zM7.677 8.737a.75.75 0 011.06-1.06l4.5 4.5a.75.75 0 01-1.06 1.06l-4.5-4.5zM3.46 3.46a.75.75 0 011.06 0l12 12a.75.75 0 11-1.06 1.06l-12-12a.75.75 0 010-1.06z" clipRule="evenodd" />
                </svg>
            </Icon>
            {offlineQueue.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-warning-500 text-white text-[10px] font-bold">
                    {offlineQueue.length}
                </span>
            )}
        </div>
    </Tooltip>
  );
};

export default OfflineIndicator;
