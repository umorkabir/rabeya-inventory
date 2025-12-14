import React from 'react';

interface StockStatusBadgeProps {
  stock: number;
  lowStockThreshold: number;
  reorderPoint?: number;
}

const StockStatusBadge: React.FC<StockStatusBadgeProps> = ({ stock, lowStockThreshold, reorderPoint }) => {
  const threshold = reorderPoint ?? lowStockThreshold;

  if (stock <= 0) {
    return (
      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-danger/10 text-danger-800 dark:bg-danger/20 dark:text-danger-200">
        Out of Stock
      </span>
    );
  }

  if (stock <= threshold) {
    return (
      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-warning/10 text-warning-800 dark:bg-warning/20 dark:text-warning-200">
        Low Stock ({stock})
      </span>
    );
  }

  return (
      <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-accent/10 text-accent-800 dark:bg-accent/20 dark:text-accent-200">
          In Stock ({stock})
      </span>
  );
};

export default StockStatusBadge;
