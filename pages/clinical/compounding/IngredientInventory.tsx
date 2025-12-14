import React from 'react';
import PlaceholderPage from '../../PlaceholderPage';

const IngredientInventory: React.FC = () => {
    return (
        <div className="animate-fade-in-up">
            <PlaceholderPage
                title="Ingredient Inventory"
                description="This section will be used to manage the inventory of raw ingredients (chemicals, bases, etc.) used in compounding. You'll be able to track lot numbers, quantities, and expiry dates."
            />
        </div>
    );
};

export default IngredientInventory;