import React from 'react';
import PlaceholderPage from '../../PlaceholderPage';

const History: React.FC = () => {
    return (
        <div className="animate-fade-in-up">
            <PlaceholderPage
                title="Communication History"
                description="This section will display a detailed log of all automated communications (SMS and email) sent to customers."
            />
        </div>
    );
};

export default History;