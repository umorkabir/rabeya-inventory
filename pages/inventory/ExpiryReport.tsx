import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Batch } from '../../types';

interface ExpiryRow {
  parentProductName: string;
  parentBrand: string;
  variationName: string;
  sku: string;
  daysToExpire: number;
  isExpired: boolean;
  batch: Batch;
  totalStock: number;
}

const calculateDaysToExpire = (expiryDate: string): { days: number; isExpired: boolean } => {
  if (!expiryDate) return { days: Infinity, isExpired: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize today's date
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return {
    days: diffDays,
    isExpired: diffDays < 0,
  };
};

const ExpiryReport: React.FC = () => {
  const { products } = useContext(DataContext);
  const [filter, setFilter] = useState<'all' | 'expired' | '30' | '90'>('30');

  const expiryData = useMemo((): ExpiryRow[] => {
    return products
      .flatMap(p =>
        p.variations.flatMap(v => 
          v.batches.map(b => {
            const { days, isExpired } = calculateDaysToExpire(b.expiryDate);
            const totalStock = Object.values(b.stockByStore || {}).reduce((sum: number, count: number) => sum + (count || 0), 0);
            return {
              parentProductName: p.name,
              parentBrand: p.brand,
              variationName: v.name,
              sku: v.sku,
              daysToExpire: days,
              isExpired: isExpired,
              batch: b,
              totalStock: totalStock,
            };
          })
        )
      )
      .filter(item => item.totalStock > 0)
      .sort((a, b) => a.daysToExpire - b.daysToExpire);
  }, [products]);

  const filteredData = useMemo(() => {
    switch (filter) {
      case 'expired':
        return expiryData.filter(item => item.isExpired);
      case '30':
        return expiryData.filter(item => !item.isExpired && item.daysToExpire <= 30);
      case '90':
        return expiryData.filter(item => !item.isExpired && item.daysToExpire <= 90);
      case 'all':
      default:
        return expiryData.filter(item => item.batch.expiryDate);
    }
  }, [expiryData, filter]);

  const getRowClass = (item: ExpiryRow) => {
    if (item.isExpired) {
      return 'bg-red-100 dark:bg-red-900/50';
    }
    if (item.daysToExpire <= 30) {
      return 'bg-yellow-100 dark:bg-yellow-900/50';
    }
    return 'hover:bg-gray-50 dark:hover:bg-gray-700';
  };

  const FilterButton: React.FC<{ value: typeof filter; label: string }> = ({ value, label }) => (
    <button
      onClick={() => setFilter(value)}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
        filter === value
          ? 'bg-primary text-white shadow'
          : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Expiry Report</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">
          Track and manage products nearing their expiration dates.
        </p>
      </header>

      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-200">Product Expiry Status</h2>
          <div className="flex space-x-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <FilterButton value="expired" label="Expired" />
            <FilterButton value="30" label="Next 30 Days" />
            <FilterButton value="90" label="Next 90 Days" />
            <FilterButton value="all" label="View All" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
              <tr>
                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Product</th>
                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Batch #</th>
                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Total Stock</th>
                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider">Expiry Date</th>
                <th className="p-4 font-semibold text-sm text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.map((item) => (
                <tr key={item.batch.id} className={getRowClass(item)}>
                  <td className="p-4">
                    <p className="font-medium text-gray-900 dark:text-gray-100">{item.parentProductName}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.variationName}</p>
                  </td>
                   <td className="p-4 text-gray-600 dark:text-gray-400 font-mono text-sm">{item.batch.batchNumber || '-'}</td>
                  <td className="p-4 text-center font-bold text-lg text-gray-900 dark:text-gray-200">{item.totalStock}</td>
                  <td className="p-4 font-medium text-gray-800 dark:text-gray-200">{new Date(item.batch.expiryDate).toLocaleDateString()}</td>
                  <td className="p-4 text-center font-semibold">
                    {item.isExpired ? (
                      <span className="text-red-600 dark:text-red-400">Expired</span>
                    ) : (
                      <span className="text-yellow-700 dark:text-yellow-400">{item.daysToExpire} days left</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
           {filteredData.length === 0 && (
              <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                  <p className="text-lg font-medium">No products match the selected filter.</p>
                  <p>Try a different timeframe to see results.</p>
              </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ExpiryReport;
