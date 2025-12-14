import React, { useMemo, useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { Page } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useSettings } from '../../context/SettingsContext';
import { calculateCustomerDue } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatting';
import ActionDropdown from '../../components/common/ActionDropdown';

interface AllCustomersProps {
  onEditCustomer: (customerId: string) => void;
  onViewCustomer: (customerId: string) => void;
}

const AllCustomers: React.FC<AllCustomersProps> = ({ onEditCustomer, onViewCustomer }) => {
  const { customers, deleteCustomer, sales, saleReturns, customerPayments, customFieldDefinitions } = useContext(DataContext);
  const { settings } = useSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Customer' && field.showInTable);
  }, [customFieldDefinitions]);

  const filteredCustomers = useMemo(() => {
    return customers
      .filter(c => c.id !== 'cust-walkin') // Exclude walk-in customer from this view
      .filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.phone.includes(searchTerm) ||
        (c.customId && c.customId.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      .map(c => ({
          ...c,
          dueAmount: calculateCustomerDue(c, sales, saleReturns, customerPayments)
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, searchTerm, sales, saleReturns, customerPayments]);

  const handleDeleteClick = (customerId: string) => {
    setCustomerToDelete(customerId);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete);
      setIsConfirmOpen(false);
      setCustomerToDelete(null);
    }
  };


  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">All Customers</h1>
            <p className="mt-1 text-text-secondary">View and manage your customer list.</p>
          </div>
          <div className="mt-4 md:mt-0">
            <input
              type="text"
              placeholder="Search by name, phone, or ID..."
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
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Address</th>
                  {customColumns.map(col => (
                      <th key={col.id}>{col.label}</th>
                  ))}
                  <th className="text-right">Due Balance</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map(c => (
                  <tr key={c.id}>
                    <td>
                        <p className="font-medium">{c.name}</p>
                        {c.customId && <p className="text-xs text-text-secondary font-mono">{c.customId}</p>}
                    </td>
                    <td className="text-sm">{c.phone}<br/>{c.email}</td>
                    <td className="text-sm text-text-secondary">{c.address}</td>
                    {customColumns.map(col => (
                        <td key={col.id} className="text-sm">
                            {c.customFields?.[col.name] !== undefined ? 
                                (col.type === 'boolean' ? (c.customFields[col.name] ? 'Yes' : 'No') : String(c.customFields[col.name])) 
                                : '-'}
                        </td>
                    ))}
                    <td className={`text-right font-semibold ${c.dueAmount > 0 ? 'text-danger' : ''}`}>{formatCurrency(c.dueAmount, settings)}</td>
                    <td className="text-center">
                       <ActionDropdown actions={[
                            { label: 'View Profile', onClick: () => onViewCustomer(c.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" /><path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.18l.88-1.32a1.651 1.651 0 011.515-.882H16.94a1.651 1.651 0 011.515.882l.88 1.32a1.651 1.651 0 010 1.18l-.88 1.32a1.651 1.651 0 01-1.515.882H3.06a1.651 1.651 0 01-1.515-.882l-.88-1.32zM10 15a5 5 0 100-10 5 5 0 000 10z" clipRule="evenodd" /></svg> },
                            { label: 'Edit', onClick: () => onEditCustomer(c.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                            { label: 'Delete', onClick: () => handleDeleteClick(c.id), className: 'text-danger', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg> },
                        ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCustomers.length === 0 && (
              <div className="text-center p-16 text-text-secondary">
                <p>No customers found matching your search.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
       <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Move Customer to Trash"
        message={<p>Are you sure you want to move this customer to the trash? They can be restored later.</p>}
        confirmButtonText="Move to Trash"
        type="warning"
      />
    </>
  );
};

export default AllCustomers;
