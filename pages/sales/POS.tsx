import React, { useState, useContext, useMemo, useEffect, useRef } from 'react';
import { DataContext } from '../../context/DataContext';
import { Customer, Discount, Page, ProductVariation, Category, Sale } from '../../types';
import PrintingStatusModal from '../../components/sales/PrintingStatusModal';
import { useNotification } from '../../context/NotificationContext';
import AddCustomerModal from '../../components/sales/AddCustomerModal';
import Icon from '../../components/Icon';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import Tooltip from '../../components/common/Tooltip';
import { calculateCustomerDue } from '../../utils/calculations';
import { useLocalization } from '../../context/LocalizationContext';
import BarcodeScannerModal from '../../components/sales/BarcodeScannerModal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import StripePaymentModal from '../../components/sales/StripePaymentModal';
import PharmacistVerificationModal from '../../components/sales/PharmacistVerificationModal';

interface POSProps {
  setCurrentPage: (page: Page) => void;
}

const POS: React.FC<POSProps> = ({ setCurrentPage }) => {
  const { customers, products, discounts, addSale, cart, setCart, addToCart, updateCartQuantity, removeFromCart, clearCart, findProductBySku, activeStore, sales, saleReturns, customerPayments, categories } = useContext(DataContext);
  const { addNotification } = useNotification();
  const { settings } = useSettings();
  const { t } = useLocalization();

  const [selectedCustomer, setSelectedCustomer] = useState<string>(customers[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<Discount | null>(null);
  const [payments, setPayments] = useState([{ id: Date.now(), method: settings.paymentMethods[0]?.name || 'Cash', amount: 0 }]);
  
  const [isPrintingModalOpen, setPrintingModalOpen] = useState(false);
  const [isAddCustomerModalOpen, setisAddCustomerModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  const [pendingSaleData, setPendingSaleData] = useState<Omit<Sale, 'id'> | null>(null);
  
  const allVariations = useMemo(() => {
    if (!activeStore) return [];
    return products.flatMap(p => 
      p.variations.map(v => ({
        ...v,
        productId: p.id,
        productName: p.name,
        category: p.category,
        shelfLocation: p.shelfLocation,
        isControlled: p.isControlled,
        medicineType: p.medicineType,
        isTaxable: p.isTaxable,
        taxRate: p.taxRate,
        stock: v.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0)
      }))
    );
  }, [products, activeStore]);

  const filteredProducts = useMemo(() => {
    return allVariations.filter(v => {
        const categoryMatch = selectedCategory === 'All' || v.category === selectedCategory;
        const searchMatch = searchTerm.trim() === '' || v.productName.toLowerCase().includes(searchTerm.toLowerCase()) || v.sku.toLowerCase().includes(searchTerm.toLowerCase());
        return categoryMatch && searchMatch;
    });
  }, [searchTerm, selectedCategory, allVariations]);

  const customerDue = useMemo(() => {
    const customer = customers.find(c => c.id === selectedCustomer);
    if(!customer) return 0;
    return calculateCustomerDue(customer, sales, saleReturns, customerPayments);
  }, [selectedCustomer, customers, sales, saleReturns, customerPayments]);
  
  const handleAddToCart = (variationId: string) => {
    const result = addToCart(variationId);
    if(result === 'OUT_OF_STOCK') {
        addNotification('This product is out of stock.', 'warning');
    }
  };
  
  const handleScanSuccess = (barcode: string) => {
    const found = findProductBySku(barcode);
    if (found) {
        handleAddToCart(found.variation.id);
    } else {
        addNotification(`Product with SKU "${barcode}" not found.`, 'error');
    }
    setIsScannerOpen(false);
  }

  // Order Calculations
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.mrp * item.quantity, 0), [cart]);
  const discountAmount = useMemo(() => {
    if (appliedDiscount) {
      return (subtotal * appliedDiscount.percentage) / 100;
    }
    return 0;
  }, [subtotal, appliedDiscount]);
  
  const taxAmount = useMemo(() => {
      const taxableSubtotal = subtotal - discountAmount;
      if (settings.isTaxInclusive) return 0;

      // Per-item tax calculation
      return cart.reduce((totalTax, item) => {
          const itemSubtotal = item.mrp * item.quantity;
          // Apply proportional discount to the item
          const proportionalDiscount = (itemSubtotal / subtotal) * discountAmount;
          const taxableItemAmount = itemSubtotal - proportionalDiscount;
          
          let taxRate = settings.taxRate; // Default tax rate
          if (item.isTaxable === false) {
              taxRate = 0;
          } else if (item.taxRate !== undefined && item.taxRate !== null) {
              taxRate = item.taxRate;
          }
          
          return totalTax + (taxableItemAmount * taxRate / 100);
      }, 0);
  }, [cart, subtotal, discountAmount, settings]);

  const grandTotal = subtotal - discountAmount + taxAmount;
  
  const totalPaid = useMemo(() => payments.reduce((sum, p) => sum + p.amount, 0), [payments]);
  const remainingDue = grandTotal - totalPaid;
  const change = totalPaid - grandTotal > 0 ? totalPaid - grandTotal : 0;
  
  const addPaymentMethod = () => setPayments([...payments, { id: Date.now(), method: settings.paymentMethods[0]?.name || 'Cash', amount: 0 }]);
  const removePaymentMethod = (id: number) => payments.length > 1 && setPayments(payments.filter(p => p.id !== id));
  const updatePayment = (id: number, field: 'method' | 'amount', value: string | number) => setPayments(payments.map(p => p.id === id ? { ...p, [field]: value } : p));
  const setPaymentAmount = (id: number, amount: number) => updatePayment(id, 'amount', Math.max(0, Math.min(amount, grandTotal)));


  const handleApplyDiscount = () => {
    const found = discounts.find(d => d.code.toLowerCase() === discountCode.toLowerCase() && d.isActive);
    if (found) {
      setAppliedDiscount(found);
      addNotification(`Discount "${found.code}" applied.`, 'success');
    } else {
      addNotification('Invalid or inactive discount code.', 'error');
      setDiscountCode('');
    }
  };
  
  const itemsRequiringVerification = useMemo(() => cart.filter(item => item.isControlled && !item.isVerified), [cart]);

  const finalizeSale = () => {
    if (cart.length === 0 || !activeStore) {
      addNotification('Cart is empty. Add products to proceed.', 'warning');
      return;
    }
    if(totalPaid < grandTotal) {
        addNotification('Payment is less than the total amount.', 'warning');
        return;
    }

    const saleData: Omit<Sale, 'id'> = {
        invoiceId: '', // Will be generated by API
        date: new Date().toISOString(),
        storeId: activeStore.id,
        customerId: selectedCustomer,
        customerName: customers.find(c => c.id === selectedCustomer)?.name || 'Walk-in Customer',
        products: cart.map(({ stock, shelfLocation, ...rest }) => rest), // Sanitize cart data
        subtotal,
        discountCode: appliedDiscount?.code,
        discountAmount,
        taxAmount,
        amount: grandTotal,
        totalPaid: totalPaid,
        paymentMethod: payments.map(p => p.method).join(', '),
        paymentStatus: remainingDue <= 0 ? 'Paid' : (totalPaid > 0 ? 'Partial' : 'Due'),
        status: 'Completed',
        shippingStatus: 'Delivered' as 'Delivered',
        soldBy: 'Admin User', // Replace with actual logged in user
    };

    // Step 1: Pharmacist Verification
    if (itemsRequiringVerification.length > 0) {
        setPendingSaleData(saleData);
        setIsVerificationModalOpen(true);
        return;
    }

    // Step 2: Payment Processing (e.g., Stripe)
    if (payments.some(p => p.method === 'Card')) {
        setPendingSaleData(saleData);
        setIsPaymentModalOpen(true);
        return;
    }

    // Step 3: Finalize if no special steps needed
    handleSuccessfulPayment(saleData);
  };
  
  const handlePharmacistVerified = (verifierId: string, verifierName: string) => {
    const verifiedCart = cart.map(item =>
        itemsRequiringVerification.some(v => v.id === item.id)
            ? { ...item, isVerified: true, verifiedBy: verifierId, verifiedByName: verifierName, verifiedAt: new Date().toISOString() }
            : item
    );
    setCart(verifiedCart);

    if (pendingSaleData) {
        const updatedSaleData = {
            ...pendingSaleData,
            products: verifiedCart.map(({ stock, shelfLocation, ...rest }) => rest)
        };
        // After verification, check for card payment
        if (payments.some(p => p.method === 'Card')) {
            setPendingSaleData(updatedSaleData);
            setIsPaymentModalOpen(true);
        } else {
            handleSuccessfulPayment(updatedSaleData);
        }
    }
    setIsVerificationModalOpen(false);
  };

  const handleSuccessfulPayment = async (saleData: Omit<Sale, 'id'>) => {
    await addSale(saleData);
    setPrintingModalOpen(true);
    clearCart();
    setAppliedDiscount(null);
    setDiscountCode('');
    setPayments([{ id: Date.now(), method: settings.paymentMethods[0]?.name || 'Cash', amount: 0 }]);
    setPendingSaleData(null);
  };

  const handleClearCart = () => {
    clearCart();
    setIsConfirmClearOpen(false);
  }

  const handleNewSale = () => {
    setPrintingModalOpen(false);
  };
  
  const handleManualPrint = () => {
    setPrintingModalOpen(false);
    setCurrentPage('print_receipt');
  };

  return (
    <>
      <div className="flex h-[calc(100vh-4rem)] bg-bg-primary text-text-primary">
        {/* Left Panel: Product Grid */}
        <div className="flex-1 flex flex-col p-3 overflow-hidden">
          {/* ... existing product grid ... */}
           <div className="flex-shrink-0 mb-3 space-y-2">
            <div className="flex gap-2">
              <input type="text" placeholder={t('search_placeholder')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="form-input flex-grow" />
              <button onClick={() => setIsScannerOpen(true)} className="btn btn-secondary !px-3">
                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1.5 5.5a.75.75 0 01.75-.75h15a.75.75 0 010 1.5h-15a.75.75 0 01-.75-.75zM2.25 10a.75.75 0 000 1.5h15a.75.75 0 000-1.5h-15zM1.5 15.5a.75.75 0 01.75-.75h15a.75.75 0 010 1.5h-15a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon>
              </button>
            </div>
            <div className="flex-shrink-0 overflow-x-auto">
              <div className="flex space-x-2">
                <button onClick={() => setSelectedCategory('All')} className={`px-4 py-1.5 text-sm font-semibold rounded-full ${selectedCategory === 'All' ? 'bg-primary text-white' : 'bg-card'}`}>All</button>
                {categories.map(c => <button key={c.id} onClick={() => setSelectedCategory(c.name)} className={`px-4 py-1.5 text-sm font-semibold rounded-full whitespace-nowrap ${selectedCategory === c.name ? 'bg-primary text-white' : 'bg-card'}`}>{c.name}</button>)}
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 -mr-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {filteredProducts.slice(0, 30).map(v => (
                <button
                  key={v.id}
                  onClick={() => handleAddToCart(v.id)}
                  disabled={v.stock <= 0}
                  className="relative group block p-3 text-left bg-card border border-border rounded-lg hover:border-primary hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50"
                >
                    {v.shelfLocation && (
                        <div className="absolute top-1.5 right-1.5 bg-black/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 z-10">
                            <Icon className="w-2.5 h-2.5">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.757.433.62.62 0 00.28.14l.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clipRule="evenodd" /></svg>
                            </Icon>
                            {v.shelfLocation}
                        </div>
                    )}
                  <p className="font-semibold text-sm leading-tight text-text-primary group-hover:text-primary">{v.productName}</p>
                  <p className="text-xs text-text-secondary">{v.name}</p>
                  <div className="flex justify-between items-baseline mt-2">
                    <p className="text-xs font-bold text-accent">{v.stock > 0 ? `${v.stock} in stock` : 'Out of stock'}</p>
                    <p className="text-sm font-bold text-text-primary">{formatCurrency(v.mrp, settings)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Cart & Checkout */}
        <div className="w-full max-w-sm lg:max-w-md bg-card border-l border-border flex flex-col">
          {/* ... existing cart header ... */}
           <div className="p-4 border-b border-border space-y-2">
            <div className="flex items-center gap-2">
                <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)} className="form-select flex-grow">
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button onClick={() => setisAddCustomerModalOpen(true)} className="btn btn-secondary !p-2.5">
                    <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M11 5a3 3 0 11-6 0 3 3 0 016 0zM2.615 16.26c-1.056-.99-1.33-2.583-.72-3.834.611-1.252 1.896-2.026 3.42-2.186a10.48 10.48 0 012.37.254c.783.21 1.54.51 2.22.888.68.378 1.303.84 1.854 1.369a.75.75 0 01-1.203.904 7.42 7.42 0 00-2.2-1.295 8.98 8.98 0 00-3.323-.424c-1.12.12-1.99.68-2.392 1.41-.403.73-.263 1.67.433 2.37.695.698 1.706.945 2.68.649.975-.296 1.836-.93 2.493-1.782a.75.75 0 111.255.844c-1.02.94-2.362 1.63-3.818 1.83-1.457.2-2.955-.13-4.162-1.08zM17.75 12.25a.75.75 0 01.75.75v2.25h2.25a.75.75 0 010 1.5H18.5v2.25a.75.75 0 01-1.5 0V16.5h-2.25a.75.75 0 010-1.5H17v-2.25a.75.75 0 01.75-.75z" /></svg></Icon>
                </button>
            </div>
            {customerDue > 0 && <p className="text-xs text-center text-danger">This customer has a due balance of {formatCurrency(customerDue, settings)}.</p>}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center py-16 text-text-secondary">{t('cart_is_empty')}</div>
            ) : cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 bg-bg-subtle p-2 rounded-lg">
                    <div className="flex-grow">
                        <p className="font-semibold text-text-primary leading-tight flex items-center gap-2">
                           {item.productName}
                           {item.isControlled && <Tooltip text="Controlled substance"><Icon className="w-4 h-4 text-warning"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" /></svg></Icon></Tooltip>}
                        </p>
                        <p className="text-xs text-text-secondary">{item.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="number" value={item.quantity} onChange={e => updateCartQuantity(item.id, parseInt(e.target.value))} className="form-input w-16 text-center !py-1"/>
                        <p className="text-sm font-semibold w-20 text-right">{formatCurrency(item.mrp * item.quantity, settings)}</p>
                    </div>
                     <button onClick={() => removeFromCart(item.id)} className="btn btn-ghost !p-1 text-danger">
                        <Icon className="w-4 h-4">X</Icon>
                    </button>
                </div>
            ))}
            {cart.length > 0 && <button onClick={() => setIsConfirmClearOpen(true)} className="text-sm text-danger font-medium hover:underline w-full text-right mt-2">Clear All</button>}
          </div>

          <div className="p-4 border-t border-border space-y-2 text-sm font-medium">
            {/* ... existing calculation display ... */}
            <div className="flex justify-between"><span>{t('subtotal')}</span><span>{formatCurrency(subtotal, settings)}</span></div>
            {appliedDiscount && <div className="flex justify-between text-danger"><span>{t('discount')} ({appliedDiscount.percentage}%)</span><span>-{formatCurrency(discountAmount, settings)}</span></div>}
            <div className="flex items-center gap-2">
                <input type="text" placeholder={t('discount_code')} value={discountCode} onChange={e => setDiscountCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleApplyDiscount()} className="form-input flex-grow !py-1" disabled={!!appliedDiscount} />
                <button onClick={handleApplyDiscount} className="btn btn-secondary !py-1" disabled={!!appliedDiscount}>{t('apply')}</button>
            </div>
            
            {taxAmount > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(taxAmount, settings)}</span></div>}
            <div className="flex justify-between text-2xl font-bold border-t border-border pt-2 mt-2"><span className="text-lg">{t('total')}</span><span>{formatCurrency(grandTotal, settings)}</span></div>

            {payments.map((p, index) => (
                <div key={p.id} className="grid grid-cols-12 gap-2 items-center">
                    <select value={p.method} onChange={e => updatePayment(p.id, 'method', e.target.value)} className="form-select col-span-5 !py-1">
                        {settings.paymentMethods.map(pm => <option key={pm.id} value={pm.name}>{pm.name}</option>)}
                    </select>
                    <input type="number" placeholder="Amount" value={p.amount || ''} onChange={e => updatePayment(p.id, 'amount', Number(e.target.value))} onFocus={e => e.target.select()} className="form-input col-span-5 text-right !py-1" />
                    {index > 0 && <button onClick={() => removePaymentMethod(p.id)} className="col-span-2 text-danger">Remove</button>}
                </div>
            ))}
            <div className="flex justify-between">
                <button onClick={addPaymentMethod} className="text-sm text-primary font-medium hover:underline">+ Add payment</button>
            </div>

            <div className="flex justify-between"><span>Total Paid</span><span>{formatCurrency(totalPaid, settings)}</span></div>
            {change > 0 && <div className="flex justify-between"><span>Change</span><span>{formatCurrency(change, settings)}</span></div>}
            <div className={`flex justify-between font-bold ${remainingDue > 0 ? 'text-danger' : 'text-accent'}`}><span>{remainingDue > 0 ? 'Due' : 'Return'}</span><span>{formatCurrency(Math.abs(remainingDue), settings)}</span></div>
            <button onClick={finalizeSale} className="btn btn-primary w-full !py-4 !text-lg !font-bold mt-2">Finalize Sale</button>
          </div>
        </div>
      </div>
      <PrintingStatusModal isOpen={isPrintingModalOpen} onStartNewSale={handleNewSale} onManualPrint={handleManualPrint} />
      <AddCustomerModal isOpen={isAddCustomerModalOpen} onClose={() => setisAddCustomerModalOpen(false)} onCustomerCreated={setSelectedCustomer} />
      <BarcodeScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScanSuccess={handleScanSuccess} />
      <StripePaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        amount={grandTotal}
        onSuccess={() => {
            if (pendingSaleData) {
                handleSuccessfulPayment(pendingSaleData);
            }
            setIsPaymentModalOpen(false);
        }}
      />
      <PharmacistVerificationModal
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        onSuccess={handlePharmacistVerified}
        itemsToVerify={itemsRequiringVerification}
      />
      <ConfirmationDialog
        isOpen={isConfirmClearOpen}
        onClose={() => setIsConfirmClearOpen(false)}
        onConfirm={handleClearCart}
        title="Clear Cart"
        message={<p>Are you sure you want to remove all items from the cart?</p>}
        type="warning"
      />
    </>
  );
};

export default POS;