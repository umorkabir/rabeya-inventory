import React from 'react';
import Card from './Card';

interface KpiCardProps {
    title: string;
    value: string | number;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value }) => {
    return (
        <Card className="p-6">
            <p className="text-sm font-medium text-text-secondary">{title}</p>
            <p className="text-4xl font-bold text-text-primary mt-2">{value}</p>
        </Card>
    );
};

export default KpiCard;