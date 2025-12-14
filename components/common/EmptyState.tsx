import React from 'react';
import Icon from '../Icon';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description }) => {
  return (
    <div className="text-center p-12 border-2 border-dashed border-main rounded-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-secondary">
            {icon}
        </div>
        <h3 className="mt-4 text-lg font-semibold text-primary">{title}</h3>
        <p className="mt-1 text-sm text-secondary">{description}</p>
    </div>
  );
};

export default EmptyState;