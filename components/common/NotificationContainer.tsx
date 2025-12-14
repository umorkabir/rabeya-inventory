import React from 'react';
import { useNotificationState } from '../../context/NotificationContext';
import Icon from '../Icon';
import { NotificationType } from '../../types';

const ICONS: Record<NotificationType, React.ReactNode> = {
  success: <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" /></svg></Icon>,
  error: <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg></Icon>,
  warning: <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg></Icon>,
  info: <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" /></svg></Icon>,
};

const STYLES: Record<NotificationType, string> = {
  success: 'bg-accent-500 border-accent-600',
  error: 'bg-danger-500 border-danger-600',
  warning: 'bg-warning-500 border-warning-600',
  info: 'bg-primary-500 border-primary-600',
};


const NotificationContainer: React.FC = () => {
    const { notifications, removeNotification } = useNotificationState();
    
    return (
        <div className="fixed top-20 right-6 z-50 space-y-3 w-80">
            {notifications.map(n => (
                <div 
                    key={n.id}
                    className={`relative flex items-start p-4 text-white rounded-xl shadow-2xl animate-fade-in-up ${STYLES[n.type]}`}
                >
                    <div className="flex-shrink-0 mr-3">{ICONS[n.type]}</div>
                    <div className="flex-grow text-sm font-medium pr-4">{n.message}</div>
                    <button onClick={() => removeNotification(n.id)} className="absolute top-2 right-2 p-1 rounded-full opacity-70 hover:opacity-100 hover:bg-black/20">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" /></svg></Icon>
                    </button>
                </div>
            ))}
        </div>
    )
}

export default NotificationContainer;