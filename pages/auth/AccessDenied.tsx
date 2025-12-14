import React from 'react';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';

const AccessDenied: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-full">
      <Card className="text-center max-w-md p-8">
        <Icon className="w-16 h-16 mx-auto text-red-500 dark:text-red-400">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </Icon>
        <h1 className="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">Access Denied</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          You do not have the necessary permissions to view this page. Please contact your administrator if you believe this is an error.
        </p>
      </Card>
    </div>
  );
};

export default AccessDenied;