import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../components/common/Card';
import { Page, Product, ProductVariation, Batch } from '../../types';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../../components/Icon';
import BarcodeModal from '../../components/products/BarcodeModal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useSettings } from '../../context/SettingsContext';

interface EditProductProps {
  setCurrentPage: (page: Page) => void;
  productId: string | null;
}

const EditProduct: React.FC<EditProductProps> = ({ setCurrentPage, productId }) => {
  const { products, updateProduct, categories, manufacturers, stores, customFieldDefinitions } = useContext(DataContext);
  const { addNotification } = useNotification();
  const { settings } = useSettings();
  const [product, setProduct] = useState<Product | null>(null);

  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [selectedVariationForBarcode, setSelectedVariationForBarcode] = useState<ProductVariation | null>(null);

  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [variationToDelete, setVariationToDelete] = useState<string | null>(null);

  const [openVariationId, setOpenVariationId] = useState<string | null>(null);

  const productCustomFields = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Product');
  }, [customFieldDefinitions]);

  useEffect(() => {
    if (productId) {
      const productToEdit = products.find(p => p.id === productId);
      if (productToEdit) {
          const productWithDefaults = {
              ...productToEdit,
              customFields: productToEdit.customFields || {}
          };
          setProduct(productWithDefaults);
          if (productWithDefaults.variations.length > 0) {
            setOpenVariationId(productWithDefaults.variations[0].id);
          }
      } else {
          setProduct(null);
      }
    }
  }, [productId, products]);
  
  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    try {
        const productToSave = {
            ...product,
            taxRate: product.taxRate ? Number(product.taxRate) : undefined,
        };
        updateProduct(productToSave);
        addNotification('Product changes saved successfully.', 'success');
    } catch (e) {
        addNotification('Error saving product.', 'error');
    }
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!product) return;
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = isCheckbox ? (e.target as HTMLInputElement).checked : undefined;
    
    setProduct(prev => prev ? { ...prev, [name]: isCheckbox ? checked : value } : null);
  };
  
  const handleCustomFieldChange = (name: string, value: any) => {
    if (!product) return;
    setProduct(prev => {
        if (!prev) return null;
        return {
            ...prev,
            customFields: {
                ...(prev.customFields || {}),
                [name]: value
            }
        };
    });
  };
  
  const handleVariationChange = (variationId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (!product) return;
    const { name, value } = e.target;
    
    setProduct(prev => {
        if (!prev) return null;
        const newVariations = prev.variations.map(v => {
            if (v.id === variationId) {
                if (name === 'mrp' || name === 'costPrice' || name === 'reorderPoint') {
                    return { ...v, [name]: parseFloat(value) || 0 };
                }
                return { ...v, [name]: value };
            }
            return v;
        });
        return { ...prev, variations: newVariations };
    });
  };

  const handleAddVariation = () => {
    if (!product) return;
    const newVariation: ProductVariation = {
        id: `var-${Date.now()}`,
        name: 'New Variation',
        sku: `${product.name.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        mrp: 0,
        costPrice: 0,
        reorderPoint: settings.lowStockThreshold || 10,
        batches: [],
    };
    setProduct(prev => prev ? { ...prev, variations: [...prev.variations, newVariation] } : null);
    setOpenVariationId(newVariation.id);
    addNotification('New variation added. Fill in the details.', 'info');
  };

  const handleDeleteVariationClick = (variationId: string) => {
    if (product && product.variations.length <= 1) {
        addNotification('Cannot delete the only variation of a product.', 'warning');
        return;
    }
    setVariationToDelete(variationId);
    setIsConfirmDeleteOpen(true);
  };
  
  const handleConfirmDeleteVariation = () => {
    if (!product || !variationToDelete) return;
    setProduct(prev => prev ? { ...prev, variations: prev.variations.filter(v => v.id !== variationToDelete) } : null);
    setIsConfirmDeleteOpen(false);
    setVariationToDelete(null);
    addNotification('Variation deleted.', 'success');
  };

  const handleOpenBarcodeModal = (variation: ProductVariation) => {
    setSelectedVariationForBarcode(variation);
    setIsBarcodeModalOpen(true);
  };

  if (!product) {
    return (
        <div className="text-center p-8">
            <p className="text-text-secondary">Loading product data or no product selected...</p>
            <button onClick={() => setCurrentPage('medicines_all')} className="mt-4 text-primary hover:underline">Go to All Medicines</button>
        </div>
    );
  }

  return (
    <>
        <form onSubmit={handleSaveChanges}>
            <div className="space-y-6">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Edit Medicine</h1>
                        <p className="mt-1 text-text-secondary">
                            Manage details for {product.name}.
                        </p>
                    </div>
                     <div className="flex gap-2">
                        <button type="button" onClick={() => setCurrentPage('medicines_all')} className="btn btn-secondary">
                            Done
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Save Changes
                        </button>
                    </div>
                </header>

                
                <Card>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div><label className="text-sm font-medium">Medicine Name</label><input type="text" name="name" value={product.name} onChange={handleProductChange} className="form-input" /></div>
                        <div><label className="text-sm font-medium">Generic Name</label><input type="text" name="genericName" value={product.genericName} onChange={handleProductChange} className="form-input" /></div>
                        <div><label className="text-sm font-medium">Manufacturer/Brand</label><select name="brand" value={product.brand} onChange={handleProductChange} className="form-select">{manufacturers.map(m=><option key={m.id}>{m.name}</option>)}</select></div>
                        <div><label className="text-sm font-medium">Category</label><select name="category" value={product.category} onChange={handleProductChange} className="form-select">{categories.map(c=><option key={c.id}>{c.name}</option>)}</select></div>
                        <div><label className="text-sm font-medium">Strength</label><input type="text" name="strength" value={product.strength} onChange={handleProductChange} className="form-input" /></div>
                        <div><label className="text-sm font-medium">Dosage Form</label><input type="text" name="dosageForm" value={product.dosageForm} onChange={handleProductChange} className="form-input" /></div>
                        <div className="md:col-span-1"><label className="text-sm font-medium">Rack/Shelf Location (Tariya)</label><input type="text" name="shelfLocation" value={product.shelfLocation} onChange={handleProductChange} className="form-input" /></div>
                         <div>
                            <label className="text-sm font-medium">Custom Tax Rate (%)</label>
                            <input type="number" step="0.01" name="taxRate" value={product.taxRate ?? ''} onChange={handleProductChange} className="form-input" placeholder={`Default (${settings.taxRate}%)`} />
                        </div>
                    </div>
                    <div className="pt-6 mt-6 border-t border-border">
                         <h3 className="text-lg font-medium mb-4">Flags & Type</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             <div>
                                <label className="text-sm font-medium">Medicine Type</label>
                                <select name="medicineType" value={product.medicineType} onChange={handleProductChange} className="form-select">
                                    <option value="Generic">Generic</option>
                                    <option value="OTC">OTC</option>
                                    <option value="Prescription">Prescription</option>
                                </select>
                             </div>
                             <div className="flex items-center pt-5">
                                 <input type="checkbox" id="isControlled" name="isControlled" checked={!!product.isControlled} onChange={handleProductChange} className="form-checkbox" />
                                 <label htmlFor="isControlled" className="ml-2 block text-sm font-medium">Controlled Substance</label>
                             </div>
                             <div className="flex items-center pt-5">
                                 <input type="checkbox" id="isTaxable" name="isTaxable" checked={!!product.isTaxable} onChange={handleProductChange} className="form-checkbox" />
                                 <label htmlFor="isTaxable" className="ml-2 block text-sm font-medium">Is Taxable</label>
                             </div>
                         </div>
                    </div>
                    {productCustomFields.length > 0 && (
                        <div className="pt-6 mt-6 border-t border-border">
                            <h3 className="text-lg font-medium mb-4">Custom Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {productCustomFields.map(field => (
                                    <div key={field.id}>
                                        <label htmlFor={`custom-${field.name}`} className="block text-sm font-medium">
                                            {field.label} {field.isRequired && <span className="text-danger">*</span>}
                                        </label>
                                        {field.type === 'text' && <input type="text" id={`custom-${field.name}`} value={product.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                        {field.type === 'number' && <input type="number" id={`custom-${field.name}`} value={product.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                        {field.type === 'date' && <input type="date" id={`custom-${field.name}`} value={product.customFields?.[field.name] || ''} onChange={e => handleCustomFieldChange(field.name, e.target.value)} className="form-input" required={field.isRequired} />}
                                        {field.type === 'boolean' && <input type="checkbox" id={`custom-${field.name}`} checked={!!product.customFields?.[field.name]} onChange={e => handleCustomFieldChange(field.name, e.target.checked)} className="form-checkbox mt-2" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Card>

                 <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Product Variations & Batches</h2>
                        <button type="button" onClick={handleAddVariation} className="btn btn-primary">
                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                            <span>Add Variation</span>
                        </button>
                    </div>
                    <div className="space-y-4">
                        {product.variations.map(variation => (
                            <div key={variation.id} className="border rounded-lg border-border">
                                <button type="button" onClick={() => setOpenVariationId(openVariationId === variation.id ? null : variation.id)} className="w-full flex items-center justify-between p-4 bg-subtle/30 rounded-t-lg">
                                    <span className="font-semibold text-lg">{variation.name}</span>
                                    <Icon className={`w-6 h-6 transition-transform ${openVariationId === variation.id ? 'rotate-180' : ''}`}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg></Icon>
                                </button>
                                {openVariationId === variation.id && (
                                    <div className="p-4 space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div><label className="text-sm">Variation Name</label><input type="text" name="name" value={variation.name} onChange={(e) => handleVariationChange(variation.id, e)} className="form-input"/></div>
                                            <div><label className="text-sm">SKU / Barcode</label><input type="text" name="sku" value={variation.sku} onChange={(e) => handleVariationChange(variation.id, e)} className="form-input"/></div>
                                            <div><label className="text-sm">MRP</label><input type="number" name="mrp" value={variation.mrp} onChange={(e) => handleVariationChange(variation.id, e)} className="form-input"/></div>
                                            <div><label className="text-sm">Cost Price</label><input type="number" name="costPrice" value={variation.costPrice} onChange={(e) => handleVariationChange(variation.id, e)} className="form-input"/></div>
                                            <div><label className="text-sm">Reorder Point</label><input type="number" name="reorderPoint" value={variation.reorderPoint} onChange={(e) => handleVariationChange(variation.id, e)} className="form-input"/></div>
                                        </div>
                                         <div className="flex items-center gap-2">
                                            <button type="button" onClick={() => handleOpenBarcodeModal(variation)} className="text-sm font-medium text-primary hover:underline">Print Barcode</button>
                                            <span className="text-text-secondary/50">|</span>
                                            <button type="button" onClick={() => handleDeleteVariationClick(variation.id)} className="text-sm font-medium text-danger hover:underline">Delete Variation</button>
                                        </div>
                                         <div className="pt-4 mt-4 border-t border-border">
                                            <h4 className="font-semibold mb-2">Stock Batches</h4>
                                            {variation.batches.length > 0 ? (
                                                <table>
                                                    <thead><tr>
                                                        <th>Batch #</th><th>Expiry</th>
                                                        {stores.map(s => <th key={s.id} className="text-center">{s.name}</th>)}
                                                    </tr></thead>
                                                    <tbody>
                                                        {variation.batches.map(batch => (
                                                            <tr key={batch.id}>
                                                                <td>{batch.batchNumber || '-'}</td>
                                                                <td>{new Date(batch.expiryDate).toLocaleDateString()}</td>
                                                                {stores.map(s => <td key={s.id} className="text-center">{batch.stockByStore[s.id] || 0}</td>)}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : <p className="text-sm text-text-secondary">No stock batches found for this variation.</p>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                 </Card>
            </div>
        </form>
      
        <BarcodeModal 
            isOpen={isBarcodeModalOpen}
            onClose={() => setIsBarcodeModalOpen(false)}
            variation={selectedVariationForBarcode}
            productName={product.name}
        />
         <ConfirmationDialog
            isOpen={isConfirmDeleteOpen}
            onClose={() => setIsConfirmDeleteOpen(false)}
            onConfirm={handleConfirmDeleteVariation}
            title="Confirm Deletion"
            message={<p>Are you sure you want to delete this variation? All its batch and stock data will be lost. This cannot be undone.</p>}
            type="danger"
        />
    </>
  );
};

export default EditProduct;