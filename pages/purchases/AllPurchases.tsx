import React, { useMemo, useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import ActionDropdown from '../../components/common/ActionDropdown';
import { Page } from '../../types';

interface AllPurchasesProps {
  setCurrentPage: (page: Page) => void;
}

const AllPurchases: React.FC<AllPurchasesProps> = ({ setCurrentPage }) => {
  const { purchases, suppliers, customFieldDefinitions } = useContext(DataContext);
  const { settings } = useSettings();
  const [searchTerm, setSearchTerm] = useState('');

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Purchase' && field.showInTable);
  }, [customFieldDefinitions]);

  const filteredPurchases = useMemo(() => {
    return purchases
      .filter(p => 
        p.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
  }, [purchases, searchTerm]);

  const getStatusBadge = (status: 'Paid' | 'Partial' | 'Due') => {
    const styles = {
      Paid: 'bg-accent/10 text-accent',
      Partial: 'bg-warning/10 text-warning',
      Due: 'bg-danger/10 text-danger',
    };
    return <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">All Purchases</h1>
          <p className="mt-1 text-text-secondary">View and manage your purchase history.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <input
            type="text"
            placeholder="Search by Invoice ID or Supplier..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="form-input w-full md:w-72"
          />
        </div>
      </header>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Invoice ID</th>
                <th>Supplier</th>
                <th className="text-right">Total Cost</th>
                <th className="text-right">Paid</th>
                <th className="text-right">Due</th>
                {customColumns.map(col => (
                    <th key={col.id}>{col.label}</th>
                ))}
                <th className="text-center">Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPurchases.map(p => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap">{new Date(p.purchaseDate).toLocaleDateString()}</td>
                  <td className="font-mono">{p.invoiceId}</td>
                  <td className="font-medium">{p.supplierName}</td>
                  <td className="text-right">{formatCurrency(p.totalCost, settings)}</td>
                  <td className="text-right text-accent">{formatCurrency(p.paidAmount, settings)}</td>
                  <td className={`text-right font-semibold ${p.totalCost - p.paidAmount > 0 ? 'text-danger' : ''}`}>{formatCurrency(p.totalCost - p.paidAmount, settings)}</td>
                  {customColumns.map(col => (
                    <td key={col.id} className="text-sm">
                        {p.customFields?.[col.name] ?? '-'}
                    </td>
                  ))}
                  <td className="text-center">{getStatusBadge(p.paymentStatus)}</td>
                   <td className="text-center">
                       <ActionDropdown actions={[
                            { label: 'Return Items', onClick: () => setCurrentPage('purchase_returns'), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.793 2.232a.75.75 0 011.06 0l3.5 3.5a.75.75 0 01-1.06 1.06L9.5 5.06v8.44a.75.75 0 01-1.5 0V5.06l-1.78 1.732a.75.75 0 01-1.06-1.06l3.5-3.5zM4.25 8.5a.75.75 0 01.75-.75h6.5a2.5 2.5 0 012.5 2.5v3.5a.75.75 0 01-1.5 0v-3.5a1 1 0 00-1-1h-6.5a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg> }
                       ]} />
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPurchases.length === 0 && (
            <div className="text-center p-16 text-text-secondary">
              <p>No purchases found matching your search.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AllPurchases;