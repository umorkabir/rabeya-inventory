import React from 'react';
import PlaceholderPage from '../../PlaceholderPage';

const Templates: React.FC = () => {
    return (
        <div className="animate-fade-in-up">
            <PlaceholderPage
                title="Message Templates"
                description="This area will allow you to view and customize the content for each automated message, using variables like {customer_name} and {product_name}."
            />
        </div>
    );
};

export default Templates;