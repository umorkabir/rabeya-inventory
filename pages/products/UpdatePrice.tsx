import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { ProductVariation, Product } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { useNotification } from '../../context/NotificationContext';

interface VariationRow extends ProductVariation {
  parentProduct: {
    id: string;
    name: string;
  };
}

const UpdatePrice: React.FC = () => {
    const { products, updateProduct } = useContext(DataContext);
    const { settings } = useSettings();
    const { addNotification } = useNotification();
    const [priceUpdates, setPriceUpdates] = useState<Record<string, { costPrice?: string; mrp?: string }>>({});
    
    const flattenedVariations = useMemo((): VariationRow[] => {
        return products.flatMap(p => p.variations.map(v => ({
            ...v,
            parentProduct: {
                id: p.id,
                name: p.name,
            }
        })));
    }, [products]);

    const handleInputChange = (variationId: string, field: 'costPrice' | 'mrp', value: string) => {
        setPriceUpdates(prev => ({
            ...prev,
            [variationId]: {
                ...(prev[variationId] || {}),
                [field]: value,
            },
        }));
    };

    const handleSaveAllChanges = () => {
        if (Object.keys(priceUpdates).length === 0) {
            addNotification('No changes to save.', 'info');
            return;
        }

        const productUpdates = new Map<string, Product>();

        // Consolidate updates by product
        Object.entries(priceUpdates).forEach(([variationId, updates]) => {
            const variationInfo = flattenedVariations.find(v => v.id === variationId);
            if (!variationInfo) return;

            const productId = variationInfo.parentProduct.id;
            // Get the latest version of the product, either from our map or the main context
            const productToUpdate = productUpdates.get(productId) || products.find(p => p.id === productId);

            if (productToUpdate) {
                const updatedVariations = productToUpdate.variations.map(v => {
                    if (v.id === variationId) {
                        const typedUpdates = updates as { costPrice?: string; mrp?: string } | undefined;
                        const newCostPriceStr = typedUpdates?.costPrice;
                        const newMrpStr = typedUpdates?.mrp;
                        
                        const newCostPrice = (newCostPriceStr !== undefined && newCostPriceStr !== '') ? parseFloat(newCostPriceStr) : v.costPrice;
                        const newMrp = (newMrpStr !== undefined && newMrpStr !== '') ? parseFloat(newMrpStr) : v.mrp;
                        
                        if (isNaN(newCostPrice) || isNaN(newMrp)) {
                            addNotification(`Invalid price for ${v.name}. Please enter a valid number.`, 'error');
                            return v; // Return original if invalid
                        }
                        return { ...v, costPrice: newCostPrice, mrp: newMrp };
                    }
                    return v;
                });
                productUpdates.set(productId, { ...productToUpdate, variations: updatedVariations });
            }
        });

        // Apply all updates
        let updateCount = 0;
        productUpdates.forEach(updatedProduct => {
            updateProduct(updatedProduct);
            updateCount++;
        });

        if (updateCount > 0) {
            addNotification(`${updateCount} product(s) updated successfully.`, 'success');
        }
        setPriceUpdates({});
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Update Product Prices</h1>
                    <p className="mt-1 text-text-secondary">
                        Modify prices for product variations. Click "Save Changes" to apply your edits.
                    </p>
                </div>
                <button 
                    onClick={handleSaveAllChanges} 
                    disabled={Object.keys(priceUpdates).length === 0}
                    className="btn btn-primary"
                >
                    Save Changes
                </button>
            </header>

            <Card className="p-0">
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th className="text-right">Current Cost Price</th>
                                <th className="text-right">Current MRP</th>
                                <th>New Cost Price</th>
                                <th>New MRP</th>
                            </tr>
                        </thead>
                        <tbody>
                            {flattenedVariations.map(variation => {
                                const hasPendingChange = variation.id in priceUpdates;
                                return (
                                <tr key={variation.id} className={hasPendingChange ? 'bg-primary/5' : ''}>
                                    <td>
                                        <p className="font-medium text-text-primary">{variation.parentProduct.name}</p>
                                        <p className="text-sm text-text-secondary">{variation.name}</p>
                                    </td>
                                    <td className="text-right text-text-secondary">{formatCurrency(variation.costPrice, settings)}</td>
                                    <td className="text-right font-medium text-text-primary">{formatCurrency(variation.mrp, settings)}</td>
                                    <td>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={priceUpdates[variation.id]?.costPrice ?? ''}
                                            onChange={(e) => handleInputChange(variation.id, 'costPrice', e.target.value)}
                                            placeholder={formatCurrency(variation.costPrice, settings)}
                                            className="form-input !mt-0 w-32"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={priceUpdates[variation.id]?.mrp ?? ''}
                                            onChange={(e) => handleInputChange(variation.id, 'mrp', e.target.value)}
                                            placeholder={formatCurrency(variation.mrp, settings)}
                                            className="form-input !mt-0 w-32"
                                        />
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default UpdatePrice;