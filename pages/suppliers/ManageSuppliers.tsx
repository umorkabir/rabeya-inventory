import React, { useMemo, useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { Page } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ActionDropdown from '../../components/common/ActionDropdown';

interface ManageSuppliersProps {
  onEditSupplier: (supplierId: string) => void;
}

const ManageSuppliers: React.FC<ManageSuppliersProps> = ({ onEditSupplier }) => {
  const { suppliers, deleteSupplier, customFieldDefinitions } = useContext(DataContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<string | null>(null);

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Supplier' && field.showInTable);
  }, [customFieldDefinitions]);

  const filteredSuppliers = useMemo(() => {
    return suppliers
      .filter(s => 
        s.company.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.phone.includes(searchTerm)
      )
      .sort((a, b) => a.company.localeCompare(b.company));
  }, [suppliers, searchTerm]);

  const handleDeleteClick = (supplierId: string) => {
    setSupplierToDelete(supplierId);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (supplierToDelete) {
      deleteSupplier(supplierToDelete);
      setIsConfirmOpen(false);
      setSupplierToDelete(null);
    }
  };


  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Manage Suppliers</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-400">View and manage your list of suppliers.</p>
          </div>
          <div className="mt-4 md:mt-0">
            <input
              type="text"
              placeholder="Search by company, name, or phone..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full md:w-72 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </header>

        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                <tr>
                  <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Company</th>
                  <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Contact Person</th>
                  <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Phone</th>
                  <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Address</th>
                  {customColumns.map(col => (
                    <th key={col.id} className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase">{col.label}</th>
                  ))}
                  <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredSuppliers.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{s.company}</td>
                    <td className="p-4 text-sm text-slate-700 dark:text-slate-300">{s.name}</td>
                    <td className="p-4 text-sm text-slate-700 dark:text-slate-300">{s.phone}</td>
                    <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{s.address}</td>
                    {customColumns.map(col => (
                        <td key={col.id} className="p-4 text-sm">
                            {s.customFields?.[col.name] ?? '-'}
                        </td>
                    ))}
                    <td className="p-4 text-center">
                       <ActionDropdown actions={[
                            { label: 'Edit', onClick: () => onEditSupplier(s.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                            { label: 'Delete', onClick: () => handleDeleteClick(s.id), className: 'text-danger', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg> },
                       ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredSuppliers.length === 0 && (
              <div className="text-center p-16 text-slate-500 dark:text-slate-400">
                <p>No suppliers found matching your search.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
       <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Move Supplier to Trash"
        message={
          <p>
            Are you sure you want to move this supplier to the trash? You can restore them later.
          </p>
        }
        confirmButtonText="Move to Trash"
      />
    </>
  );
};

export default ManageSuppliers;