import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode; // For action buttons
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, children }) => {
  return (
    <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
            <h1 className="text-4xl font-bold text-text-primary leading-tight">{title}</h1>
            {description && <p className="mt-1 text-text-secondary">{description}</p>}
        </div>
        {children && <div className="flex-shrink-0">{children}</div>}
    </header>
  );
};

export default PageHeader;