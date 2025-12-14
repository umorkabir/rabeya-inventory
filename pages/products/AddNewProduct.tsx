import React, { useState, useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { useSettings } from '../../context/SettingsContext';

interface AddNewMedicineProps {
  onMedicineCreated: (medicineId: string) => void;
}

const AddNewMedicine: React.FC<AddNewMedicineProps> = ({ onMedicineCreated }) => {
  const { addProduct: addMedicine, manufacturers, categories } = useContext(DataContext);
  const { addNotification } = useNotification();
  const { settings } = useSettings();
  const [medicine, setMedicine] = useState({
    name: '',
    brand: manufacturers[0]?.name || '',
    category: categories[0]?.name || '',
    genericName: '',
    strength: '',
    dosageForm: '',
    medicineType: 'Generic' as 'Generic' | 'OTC' | 'Prescription',
    shelfLocation: '',
    isTaxable: true,
    taxRate: '', // Stored as string to allow empty input
  });
  const [isCreating, setIsCreating] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setMedicine(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine.name.trim() || !medicine.brand || !medicine.category) {
      addNotification('Please fill out all required fields.', 'warning');
      return;
    }
    setIsCreating(true);
    const newMedicine = await addMedicine({
      ...medicine,
      name: medicine.name.trim(),
      genericName: medicine.genericName.trim(),
      strength: medicine.strength.trim(),
      dosageForm: medicine.dosageForm.trim(),
      shelfLocation: medicine.shelfLocation.trim(),
      taxRate: medicine.taxRate ? parseFloat(medicine.taxRate) : undefined,
      variations: [],
    });
    onMedicineCreated(newMedicine.id);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header className="text-center">
        <h1 className="text-3xl font-bold">Add New Medicine</h1>
        <p className="mt-1 text-text-secondary">
          Fill in the basic details. You can add variations and more information in the next step.
        </p>
      </header>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium">Medicine Name <span className="text-danger">*</span></label>
              <input type="text" id="name" name="name" value={medicine.name} onChange={handleChange} className="form-input" placeholder="e.g., Tylenol Extra Strength" required autoFocus />
            </div>
            <div>
              <label htmlFor="genericName" className="block text-sm font-medium">Generic Name</label>
              <input type="text" id="genericName" name="genericName" value={medicine.genericName} onChange={handleChange} className="form-input" placeholder="e.g., Acetaminophen" />
            </div>
             <div>
              <label htmlFor="brand" className="block text-sm font-medium">Manufacturer <span className="text-danger">*</span></label>
              <select id="brand" name="brand" value={medicine.brand} onChange={handleChange} className="form-select" required>
                {manufacturers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium">Category <span className="text-danger">*</span></label>
              <select id="category" name="category" value={medicine.category} onChange={handleChange} className="form-select" required>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
             <div>
              <label htmlFor="strength" className="block text-sm font-medium">Strength</label>
              <input type="text" id="strength" name="strength" value={medicine.strength} onChange={handleChange} className="form-input" placeholder="e.g., 500mg" />
            </div>
             <div>
              <label htmlFor="dosageForm" className="block text-sm font-medium">Dosage Form</label>
              <input type="text" id="dosageForm" name="dosageForm" value={medicine.dosageForm} onChange={handleChange} className="form-input" placeholder="e.g., Tablet, Syrup" />
            </div>
            <div>
              <label htmlFor="medicineType" className="block text-sm font-medium">Medicine Type</label>
              <select id="medicineType" name="medicineType" value={medicine.medicineType} onChange={handleChange} className="form-select">
                <option value="Generic">Generic</option>
                <option value="OTC">OTC</option>
                <option value="Prescription">Prescription</option>
              </select>
            </div>
             <div >
              <label htmlFor="shelfLocation" className="block text-sm font-medium">Rack/Shelf Location (Tariya)</label>
              <input type="text" id="shelfLocation" name="shelfLocation" value={medicine.shelfLocation} onChange={handleChange} className="form-input" placeholder="e.g., Rack 5, Shelf B" />
            </div>
            <div className="md:col-span-2 grid grid-cols-2 gap-6 items-center pt-4 border-t border-border">
                <div>
                    <label htmlFor="taxRate" className="block text-sm font-medium">Custom Tax Rate (%)</label>
                    <input type="number" id="taxRate" name="taxRate" value={medicine.taxRate} onChange={handleChange} className="form-input" placeholder={`Default (${settings.taxRate}%)`} />
                </div>
                 <div className="pt-5">
                    <label className="flex items-center">
                        <input type="checkbox" id="isTaxable" name="isTaxable" checked={medicine.isTaxable} onChange={handleChange} className="form-checkbox" />
                        <span className="ml-2 block text-sm font-medium">This product is taxable</span>
                    </label>
                </div>
            </div>
          </div>
          <div className="pt-2">
            <button type="submit" disabled={isCreating} className="btn btn-primary w-full !py-3 disabled:bg-slate-400">
              {isCreating ? 'Creating...' : 'Create Medicine & Continue'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddNewMedicine;