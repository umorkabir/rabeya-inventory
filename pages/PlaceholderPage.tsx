import React from 'react';
import Card from '../components/common/Card';
import Icon from '../components/Icon';

const PlaceholderPage: React.FC<{title: string, description: string}> = ({title, description}) => {
  return (
    <div className="flex flex-col items-center justify-center h-full -mt-16">
        <div className="text-center p-8 max-w-lg">
            <div className="mx-auto mb-6 bg-slate-200 dark:bg-slate-700 rounded-full h-20 w-20 flex items-center justify-center">
                <Icon className="w-10 h-10 text-slate-500 dark:text-slate-400">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.474-4.474c-.047-.58-.022-1.193-.14-1.743m-2.496 3.03l-4.655-5.653a2.548 2.548 0 113.586-3.586l6.837 5.63m-5.108.233c.55.164 1.163.188 1.743-.14a4.5 4.5 0 004.474-4.474c-.047-.58-.022-1.193-.14-1.743" />
                    </svg>
                </Icon>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{title}</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
                {description}
            </p>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-500">
                This feature is under active development and will be available soon. Thank you for your patience!
            </p>
        </div>
    </div>
  );
};

export default PlaceholderPage;
