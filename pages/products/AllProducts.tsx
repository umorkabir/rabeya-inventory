import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useSettings } from '../../context/SettingsContext';
import StockStatusBadge from '../../components/common/StockStatusBadge';
import Icon from '../../components/Icon';
import Tooltip from '../../components/common/Tooltip';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ActionDropdown from '../../components/common/ActionDropdown';

interface AllMedicinesProps {
  onEditMedicine: (medicineId: string) => void;
}

const AllMedicines: React.FC<AllMedicinesProps> = ({ onEditMedicine }) => {
  const { products: medicines, categories, manufacturers, activeStore, deleteProduct: deleteMedicine, customFieldDefinitions } = useContext(DataContext);
  const { settings } = useSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ category: '', brand: '' });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState<string | null>(null);

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Product' && field.showInTable);
  }, [customFieldDefinitions]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const flatFilteredMedicines = useMemo(() => {
    const flatList = medicines.flatMap(p => 
      p.variations.map(v => ({
        ...v,
        medicineId: p.id,
        medicineName: p.name,
        variationName: v.name,
        genericName: p.genericName,
        medicineType: p.medicineType,
        category: p.category,
        brand: p.brand,
        customFields: p.customFields,
        shelfLocation: p.shelfLocation,
      }))
    );
    
    return flatList.filter(item => {
        const categoryMatch = !filters.category || item.category === filters.category;
        const brandMatch = !filters.brand || item.brand === filters.brand;
        const searchMatch = searchTerm === '' || 
          item.medicineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.shelfLocation && item.shelfLocation.toLowerCase().includes(searchTerm.toLowerCase()));
        return categoryMatch && brandMatch && searchMatch;
    }).sort((a, b) => a.medicineName.localeCompare(b.medicineName) || a.variationName.localeCompare(b.variationName));
  }, [medicines, searchTerm, filters]);
  
  const handleDeleteClick = (medicineId: string) => {
    setMedicineToDelete(medicineId);
    setIsConfirmOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (medicineToDelete) {
      deleteMedicine(medicineToDelete);
      setIsConfirmOpen(false);
      setMedicineToDelete(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold">All Medicines</h1>
          <p className="mt-1 text-text-secondary">Browse and manage your medicine catalog.</p>
        </header>

        <Card>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="search" className="sr-only">Search</label>
              <input type="text" id="search" placeholder="Search by name, generic, SKU, or location..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="form-input" />
            </div>
            <div>
              <label htmlFor="category" className="sr-only">Category</label>
              <select id="category" name="category" value={filters.category} onChange={handleFilterChange} className="form-select"><option value="">All Categories</option>{categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}</select>
            </div>
            <div>
              <label htmlFor="brand" className="sr-only">Brand</label>
              <select id="brand" name="brand" value={filters.brand} onChange={handleFilterChange} className="form-select"><option value="">All Brands</option>{manufacturers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select>
            </div>
          </div>
        </Card>
        
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>SKU</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Brand</th>
                  {customColumns.map(col => (
                      <th key={col.id}>{col.label}</th>
                  ))}
                  <th className="text-center">Stock ({activeStore?.name})</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {flatFilteredMedicines.map(item => {
                  const stock = activeStore ? item.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0) : 0;
                  return (
                    <tr key={item.id}>
                      <td>
                        <p className="font-medium text-text-primary">{item.medicineName}</p>
                        <p className="text-xs text-text-secondary">{item.variationName}</p>
                      </td>
                      <td className="font-mono">{item.sku}</td>
                      <td>{item.shelfLocation}</td>
                      <td>{item.medicineType}</td>
                      <td>{item.category}</td>
                      <td>{item.brand}</td>
                       {customColumns.map(col => (
                        <td key={col.id}>
                            {item.customFields?.[col.name] ?? '-'}
                        </td>
                      ))}
                      <td className="text-center font-semibold text-lg">{stock}</td>
                      <td><StockStatusBadge stock={stock} lowStockThreshold={settings.lowStockThreshold} /></td>
                      <td className="text-center">
                        <ActionDropdown actions={[
                            { label: 'Edit', onClick: () => onEditMedicine(item.medicineId), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                            { label: 'Delete', onClick: () => handleDeleteClick(item.medicineId), className: 'text-danger', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg> },
                        ]} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {flatFilteredMedicines.length === 0 && (
                <div className="text-center p-16 text-text-secondary">
                    <p>No medicines found matching your search criteria.</p>
                </div>
            )}
          </div>
        </Card>
      </div>
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Move to Trash"
        message={
          <p>
            Are you sure you want to move this medicine to the trash? It can be restored later.
          </p>
        }
        confirmButtonText="Move to Trash"
        type="warning"
      />
    </>
  );
};

export default AllMedicines;
