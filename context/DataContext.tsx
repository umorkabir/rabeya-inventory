import React, { createContext, ReactNode, useState, useMemo, useCallback, useContext, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import * as api from '../services/api';
import { 
    Product, Customer, Sale, User, Supplier, Purchase, Expense, Discount, Subscription, 
    Reminder, Category, Manufacturer, Unit, Store, StockEntry, StockAdjustment, StockTransfer, 
    CustomerGroup, CustomerPayment, SupplierPayment, SaleReturn, PurchaseReturn, ExpenseCategory,
    AuditLog, ItemType, License, Prescription, CustomFieldDefinition,
    AIParsedSaleItem,
    AttendanceRecord,
    Shift,
    Appointment,
    InstitutionalClient,
    Invoice,
    PendingControlledSubstancePickup,
    CompoundingFormula,
    CompoundedProductLog,
    MtmCase,
    ClinicalIntervention,
    CommunicationWorkflow,
    ControlledSubstanceLogEntry,
    NavGroupConfig,
    Page,
    ProductVariation
} from '../types';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { DEFAULT_NAV_CONFIG } from '../config/navConfig';

interface DataContextType {
  isLoading: boolean;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  users: User[];
  suppliers: Supplier[];
  purchases: Purchase[];
  expenses: Expense[];
  discounts: Discount[];
  subscriptions: Subscription[];
  reminders: Reminder[];
  categories: Category[];
  manufacturers: Manufacturer[];
  units: Unit[];
  stores: Store[];
  stockEntries: StockEntry[];
  stockAdjustments: StockAdjustment[];
  stockTransfers: StockTransfer[];
  customerGroups: CustomerGroup[];
  customerPayments: CustomerPayment[];
  supplierPayments: SupplierPayment[];
  saleReturns: SaleReturn[];
  purchaseReturns: PurchaseReturn[];
  expenseCategories: ExpenseCategory[];
  auditLogs: AuditLog[];
  licenses: License[];
  prescriptions: Prescription[];
  permissions: Record<string, Page[]>;
  customFieldDefinitions: CustomFieldDefinition[];
  attendanceRecords: AttendanceRecord[];
  shifts: Shift[];
  appointments: Appointment[];
  institutionalClients: InstitutionalClient[];
  invoices: Invoice[];
  pendingPickups: PendingControlledSubstancePickup[];
  controlledSubstanceLog: ControlledSubstanceLogEntry[];
  compoundingFormulas: CompoundingFormula[];
  compoundedProductLogs: CompoundedProductLog[];
  mtmCases: MtmCase[];
  clinicalInterventions: ClinicalIntervention[];
  communicationWorkflows: CommunicationWorkflow[];
  navConfig: NavGroupConfig[];
  updateNavConfig: (config: NavGroupConfig[]) => Promise<void>;

  // Trash
  trashedProducts: Product[];
  trashedCustomers: Customer[];
  trashedSales: Sale[];
  trashedSuppliers: Supplier[];
  trashedExpenses: Expense[];
  trashedUsers: User[];

  activeStore: Store | null;
  setActiveStore: (store: Store | null) => void;
  
  cart: (ProductVariation & { quantity: number; productId: string; productName: string; shelfLocation: string; isVerified?: boolean; medicineType: Product['medicineType']; isControlled?: boolean; })[];
  addToCart: (variationId: string) => 'SUCCESS' | 'OUT_OF_STOCK';
  updateCartQuantity: (variationId: string, newQuantity: number) => void;
  removeFromCart: (variationId: string) => void;
  clearCart: () => void;
  addMultipleToCart: (items: AIParsedSaleItem[]) => { addedCount: number; notFoundCount: number };
  setCart: React.Dispatch<React.SetStateAction<(ProductVariation & { quantity: number; productId: string; productName: string; shelfLocation: string; isVerified?: boolean; medicineType: Product['medicineType']; isControlled?: boolean; })[]>>;

  lastSale: Sale | null;
  setLastSale: (sale: Sale | null) => void;

  addProduct: (product: Omit<Product, 'id'>) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  addCustomer: (customer: Omit<Customer, 'id'>) => Promise<Customer>;
  updateCustomer: (customer: Customer) => Promise<void>;
  deleteCustomer: (customerId: string) => Promise<void>;

  addSale: (saleData: Omit<Sale, 'id'>) => Promise<Sale>;
  updateSale: (sale: Sale) => Promise<void>;
  
  addUser: (userData: Omit<User, 'id'>) => Promise<User>;
  updateUser: (user: User) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  verifyUserPassword: (password: string) => Promise<User | null>;
  
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<Supplier>;
  updateSupplier: (supplier: Supplier) => Promise<void>;
  deleteSupplier: (supplierId: string) => Promise<void>;

  addPurchase: (purchase: Omit<Purchase, 'id'>) => Promise<void>;

  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (expenseId: string) => Promise<void>;

  addSaleReturn: (returnData: Omit<SaleReturn, 'id'>) => Promise<void>;
  addPurchaseReturn: (returnData: Omit<PurchaseReturn, 'id'>) => Promise<void>;

  addCustomerPayment: (payment: Omit<CustomerPayment, 'id'>) => Promise<void>;
  addBulkCustomerPayments: (payments: Omit<CustomerPayment, 'id'>[]) => Promise<void>;
  addSupplierPayment: (payment: Omit<SupplierPayment, 'id'>) => Promise<void>;
  
  addStockEntry: (entry: Omit<StockEntry, 'id'>) => Promise<void>;
  addStockAdjustment: (adjustment: Omit<StockAdjustment, 'id'>) => Promise<void>;
  addStockTransfer: (transfer: Omit<StockTransfer, 'id'>) => Promise<void>;
  updateStockTransferStatus: (transferId: string, status: StockTransfer['status']) => Promise<void>;

  addDiscount: (discount: Omit<Discount, 'id'>) => Promise<void>;
  updateDiscount: (discount: Discount) => Promise<void>;
  deleteDiscount: (discountId: string) => Promise<void>;
  
  addSubscription: (subscription: Omit<Subscription, 'id'>) => Promise<void>;
  updateSubscription: (subscription: Subscription) => Promise<void>;

  addReminder: (reminder: Omit<Reminder, 'id'>) => Promise<void>;
  updateReminder: (reminder: Reminder) => Promise<void>;
  deleteReminder: (reminderId: string) => Promise<void>;

  addPrescription: (prescription: Omit<Prescription, 'id'>) => Promise<void>;
  
  addAppointment: (appointment: Omit<Appointment, 'id' | 'status'>) => Promise<void>;
  updateAppointment: (appointment: Appointment) => Promise<void>;
  deleteAppointment: (appointmentId: string) => Promise<void>;

  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addManufacturer: (manufacturer: Omit<Manufacturer, 'id'>) => Promise<void>;
  updateManufacturer: (manufacturer: Manufacturer) => Promise<void>;
  deleteManufacturer: (id: string) => Promise<void>;
  addUnit: (unit: Omit<Unit, 'id'>) => Promise<void>;
  updateUnit: (unit: Unit) => Promise<void>;
  deleteUnit: (id: string) => Promise<void>;
  addStore: (store: Omit<Store, 'id'>) => Promise<void>;
  updateStore: (store: Store) => Promise<void>;
  deleteStore: (id: string) => Promise<void>;
  addCustomerGroup: (group: Omit<CustomerGroup, 'id'>) => Promise<void>;
  updateCustomerGroup: (group: CustomerGroup) => Promise<void>;
  deleteCustomerGroup: (id: string) => Promise<void>;
  addExpenseCategory: (category: Omit<ExpenseCategory, 'id'>) => Promise<void>;
  updateExpenseCategory: (category: ExpenseCategory) => Promise<void>;
  deleteExpenseCategory: (id: string) => Promise<void>;
  
  addLicense: (license: Omit<License, 'id'>) => Promise<void>;
  updateLicense: (license: License) => Promise<void>;
  
  updatePermissions: (role: string, permissions: Page[]) => Promise<void>;

  addCustomFieldDefinition: (field: Omit<CustomFieldDefinition, 'id'>) => Promise<CustomFieldDefinition>;
  updateCustomFieldDefinition: (field: CustomFieldDefinition) => Promise<void>;
  deleteCustomFieldDefinition: (id: string) => Promise<void>;

  restoreItem: (itemId: string, itemType: ItemType) => Promise<void>;
  permanentlyDeleteItem: (itemId: string, itemType: ItemType) => Promise<void>;

  findProductBySku: (sku: string) => { product: Product, variation: ProductVariation } | null;
  
  clockInOut: (userId: string, userName: string, storeId: string) => Promise<void>;

  addInstitutionalClient: (client: Omit<InstitutionalClient, 'id'>) => Promise<void>;
  updateInstitutionalClient: (client: InstitutionalClient) => Promise<void>;
  deleteInstitutionalClient: (id: string) => Promise<void>;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<void>;
  updateInvoice: (invoice: Invoice) => Promise<void>;

  dispenseControlledSubstance: (pickupId: string, signatureDataUrl: string, patientSignatureName: string) => Promise<void>;
  addCompoundingFormula: (formula: Omit<CompoundingFormula, 'id'>) => Promise<void>;
  addClinicalIntervention: (intervention: Omit<ClinicalIntervention, 'id'>) => Promise<void>;

  toggleCommunicationWorkflow: (workflowId: string) => Promise<void>;

  resetData: () => Promise<void>;
  importData: (data: any) => Promise<{success: boolean, message: string}>;
  reloadData: () => Promise<void>;
}

export const DataContext = createContext<DataContextType>({} as DataContextType);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const { addNotification } = useNotification();
    const [isLoading, setIsLoading] = useState(true);

    // State
    const [products, setProducts] = useState<Product[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [sales, setSales] = useState<Sale[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [discounts, setDiscounts] = useState<Discount[]>([]);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [stores, setStores] = useState<Store[]>([]);
    const [stockEntries, setStockEntries] = useState<StockEntry[]>([]);
    const [stockAdjustments, setStockAdjustments] = useState<StockAdjustment[]>([]);
    const [stockTransfers, setStockTransfers] = useState<StockTransfer[]>([]);
    const [customerGroups, setCustomerGroups] = useState<CustomerGroup[]>([]);
    const [customerPayments, setCustomerPayments] = useState<CustomerPayment[]>([]);
    const [supplierPayments, setSupplierPayments] = useState<SupplierPayment[]>([]);
    const [saleReturns, setSaleReturns] = useState<SaleReturn[]>([]);
    const [purchaseReturns, setPurchaseReturns] = useState<PurchaseReturn[]>([]);
    const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [licenses, setLicenses] = useState<License[]>([]);
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [customFieldDefinitions, setCustomFieldDefinitions] = useState<CustomFieldDefinition[]>([]);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [institutionalClients, setInstitutionalClients] = useState<InstitutionalClient[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [pendingPickups, setPendingPickups] = useState<PendingControlledSubstancePickup[]>([]);
    const [controlledSubstanceLog, setControlledSubstanceLog] = useState<ControlledSubstanceLogEntry[]>([]);
    const [compoundingFormulas, setCompoundingFormulas] = useState<CompoundingFormula[]>([]);
    const [compoundedProductLogs, setCompoundedProductLogs] = useState<CompoundedProductLog[]>([]);
    const [mtmCases, setMtmCases] = useState<MtmCase[]>([]);
    const [clinicalInterventions, setClinicalInterventions] = useState<ClinicalIntervention[]>([]);
    const [communicationWorkflows, setCommunicationWorkflows] = useState<CommunicationWorkflow[]>([]);
    const [permissions, setPermissions] = useState<Record<string, Page[]>>({});
    const [navConfig, setNavConfig] = useState<NavGroupConfig[]>([]);

    // Trash State
    const [trashedProducts, setTrashedProducts] = useState<Product[]>([]);
    const [trashedCustomers, setTrashedCustomers] = useState<Customer[]>([]);
    const [trashedSales, setTrashedSales] = useState<Sale[]>([]);
    const [trashedSuppliers, setTrashedSuppliers] = useState<Supplier[]>([]);
    const [trashedExpenses, setTrashedExpenses] = useState<Expense[]>([]);
    const [trashedUsers, setTrashedUsers] = useState<User[]>([]);

    const [cart, setCart] = useLocalStorage<DataContextType['cart']>('cart', []);
    const [lastSale, setLastSale] = useLocalStorage<Sale | null>('lastSale', null);
    const [activeStore, setActiveStore] = useLocalStorage<Store | null>('activeStore', null);

    const loadAllData = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await api.getAllData();
            setProducts(data.products || []);
            setCustomers(data.customers || []);
            setSales(data.sales || []);
            setUsers(data.users || []);
            setSuppliers(data.suppliers || []);
            setPurchases(data.purchases || []);
            setExpenses(data.expenses || []);
            setDiscounts(data.discounts || []);
            setSubscriptions(data.subscriptions || []);
            setReminders(data.reminders || []);
            setCategories(data.categories || []);
            setManufacturers(data.manufacturers || []);
            setUnits(data.units || []);
            setStores(data.stores || []);
            setStockEntries(data.stockEntries || []);
            setStockAdjustments(data.stockAdjustments || []);
            setStockTransfers(data.stockTransfers || []);
            setCustomerGroups(data.customerGroups || []);
            setCustomerPayments(data.customerPayments || []);
            setSupplierPayments(data.supplierPayments || []);
            setSaleReturns(data.saleReturns || []);
            setPurchaseReturns(data.purchaseReturns || []);
            setExpenseCategories(data.expenseCategories || []);
            setAuditLogs(data.auditLogs || []);
            setLicenses(data.licenses || []);
            setPrescriptions(data.prescriptions || []);
            setPermissions(data.permissions || {});
            setCustomFieldDefinitions(data.customFieldDefinitions || []);
            setAttendanceRecords(data.attendanceRecords || []);
            setShifts(data.shifts || []);
            setAppointments(data.appointments || []);
            setInstitutionalClients(data.institutionalClients || []);
            setInvoices(data.invoices || []);
            setPendingPickups(data.pendingPickups || []);
            setControlledSubstanceLog(data.controlledSubstanceLog || []);
            setCompoundingFormulas(data.compoundingFormulas || []);
            setCompoundedProductLogs(data.compoundedProductLogs || []);
            setMtmCases(data.mtmCases || []);
            setClinicalInterventions(data.clinicalInterventions || []);
            setCommunicationWorkflows(data.communicationWorkflows || []);
            setNavConfig(data.navConfig && data.navConfig.length > 0 ? data.navConfig : DEFAULT_NAV_CONFIG);
            setTrashedProducts(data.trashedProducts || []);
            setTrashedCustomers(data.trashedCustomers || []);
            setTrashedSales(data.trashedSales || []);
            setTrashedSuppliers(data.trashedSuppliers || []);
            setTrashedExpenses(data.trashedExpenses || []);
            setTrashedUsers(data.trashedUsers || []);

            // Set active store if not set or invalid
            const currentActiveStore = JSON.parse(localStorage.getItem('activeStore') || 'null');
            if (!currentActiveStore || !data.stores.some((s: Store) => s.id === currentActiveStore.id)) {
                setActiveStore(data.stores[0] || null);
            }

        } catch (error) {
            console.error("Failed to load data from API", error);
            addNotification("Could not load pharmacy data. Please try again.", "error");
        } finally {
            setIsLoading(false);
        }
    }, [addNotification, setActiveStore]);

    useEffect(() => {
        loadAllData();
    }, [loadAllData]);
    
    const logAction = useCallback(async (action: string, details: string) => {
        if (!user) return;
        const newLog = await api.addAuditLog(action, details, user.id, user.name);
        setAuditLogs(prev => [newLog, ...prev]);
    }, [user]);

    // Cart logic remains synchronous as it's client-side state
    const addToCart = useCallback((variationId: string) => {
      const product = products.find(p => p.variations.some(v => v.id === variationId));
      const variation = product?.variations.find(v => v.id === variationId);
      if (!product || !variation || !activeStore) return 'OUT_OF_STOCK';

      const stock = variation.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0);
      const existingCartItem = cart.find(item => item.id === variationId);
      const quantityInCart = existingCartItem ? existingCartItem.quantity : 0;
      
      if (stock > quantityInCart) {
        if (existingCartItem) {
            setCart(cart.map(item => item.id === variationId ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            setCart([...cart, { ...variation, quantity: 1, productId: product.id, productName: product.name, shelfLocation: product.shelfLocation, isControlled: product.isControlled, medicineType: product.medicineType, isVerified: false }]);
        }
        return 'SUCCESS';
      }
      return 'OUT_OF_STOCK';
    }, [products, cart, activeStore, setCart]);
    const updateCartQuantity = (variationId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            removeFromCart(variationId);
        } else {
            setCart(cart.map(item => item.id === variationId ? { ...item, quantity: newQuantity } : item));
        }
    };
    const removeFromCart = (variationId: string) => setCart(cart.filter(item => item.id !== variationId));
    const clearCart = () => setCart([]);
    const findProductBySku = useCallback((sku: string) => {
        for (const product of products) {
            for (const variation of product.variations) {
                if (variation.sku === sku) {
                    return { product, variation };
                }
            }
        }
        return null;
    }, [products]);
    const addMultipleToCart = useCallback((items: AIParsedSaleItem[]): { addedCount: number; notFoundCount: number } => {
        let addedCount = 0;
        let notFoundCount = 0;
        const outOfStockMessages: string[] = [];

        const newCart = [...cart];

        items.forEach(item => {
            const found = findProductBySku(item.sku);
            if (found) {
                const { product, variation } = found;

                if (!activeStore) return;

                const stock = variation.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0);
                const existingCartItemIndex = newCart.findIndex(cartItem => cartItem.id === variation.id);
                const quantityInCart = existingCartItemIndex !== -1 ? newCart[existingCartItemIndex].quantity : 0;

                const quantityToAdd = item.quantity;
                
                if (stock >= quantityInCart + quantityToAdd) {
                    if (existingCartItemIndex !== -1) {
                        newCart[existingCartItemIndex] = {
                            ...newCart[existingCartItemIndex],
                            quantity: newCart[existingCartItemIndex].quantity + quantityToAdd
                        };
                    } else {
                        newCart.push({ ...variation, quantity: quantityToAdd, productId: product.id, productName: product.name, shelfLocation: product.shelfLocation, isControlled: product.isControlled, medicineType: product.medicineType, isVerified: false });
                    }
                    addedCount++;
                } else {
                    outOfStockMessages.push(`${product.name} (${variation.name})`);
                }
            } else {
                notFoundCount++;
            }
        });

        setCart(newCart);
        if(outOfStockMessages.length > 0) {
            addNotification(`${outOfStockMessages.join(', ')} had insufficient stock.`, 'warning');
        }

        return { addedCount, notFoundCount };
    }, [cart, findProductBySku, activeStore, setCart, addNotification]);

    // ASYNC CRUD operations
    const addProduct = async (productData: Omit<Product, 'id'>) => {
        const newProduct = await api.addProduct(productData, user);
        setProducts(prev => [...prev, newProduct]);
        await logAction('create product', `Created product: ${newProduct.name}`);
        return newProduct;
    };
    const updateProduct = async (product: Product) => {
        await api.updateProduct(product, user);
        setProducts(prev => prev.map(p => p.id === product.id ? product : p));
        await logAction('update product', `Updated product: ${product.name}`);
    };
    const deleteProduct = async (productId: string) => {
        const deleted = await api.deleteProduct(productId, user);
        if (deleted) {
            setProducts(prev => prev.filter(p => p.id !== productId));
            setTrashedProducts(prev => [deleted, ...prev]);
            await logAction('delete product', `Deleted product: ${deleted.name}`);
        }
    };
    
    const addSale = async (saleData: Omit<Sale, 'id'>) => {
        const newSale = await api.addSale(saleData, user);
        setLastSale(newSale);
        // FIX: Replaced non-existent `api.getProducts()` with `loadAllData()` to refresh component state after stock updates, which is the established pattern in this file.
        // Stock update is handled in API, so we need to refresh products state
        await loadAllData();
        await logAction('create sale', `Sale ${newSale.invoiceId}`);
        return newSale;
    };

    // Generic CRUD wrapper
    const createCrud = <T extends { id: string, name?: string, company?: string, title?: string }>(
        stateSetter: React.Dispatch<React.SetStateAction<T[]>>,
        apiAdd: (data: Omit<T, 'id'>, user: User | null) => Promise<T>,
        apiUpdate: (data: T, user: User | null) => Promise<void>,
        apiDelete: (id: string, user: User | null) => Promise<T | undefined>,
        trashSetter?: React.Dispatch<React.SetStateAction<T[]>>,
        itemName?: string
    ) => ({
        add: async (data: Omit<T, 'id'>): Promise<T> => {
            const newItem = await apiAdd(data, user);
            stateSetter(prev => [...prev, newItem]);
            const name = newItem.name || (newItem as any).company || (newItem as any).title || newItem.id;
            if (itemName) await logAction(`create ${itemName}`, `Created ${itemName}: ${name}`);
            return newItem;
        },
        update: async (data: T) => {
            await apiUpdate(data, user);
            stateSetter(prev => prev.map(item => item.id === data.id ? data : item));
            const name = data.name || (data as any).company || (data as any).title || data.id;
            if (itemName) await logAction(`update ${itemName}`, `Updated ${itemName}: ${name}`);
        },
        delete: async (id: string) => {
            const deletedItem = await apiDelete(id, user);
            if (deletedItem) {
                stateSetter(prev => prev.filter(item => item.id !== id));
                if (trashSetter) trashSetter(prev => [deletedItem, ...prev]);
                const name = deletedItem.name || (deletedItem as any).company || (deletedItem as any).title || deletedItem.id;
                if (itemName) await logAction(`delete ${itemName}`, `Deleted ${itemName}: ${name}`);
            }
        }
    });

    const customerCrud = createCrud(setCustomers, api.addCustomer, api.updateCustomer, api.deleteCustomer, setTrashedCustomers, 'customer');
    const userCrud = createCrud(setUsers, api.addUser, api.updateUser, api.deleteUser, setTrashedUsers, 'user');
    const supplierCrud = createCrud(setSuppliers, api.addSupplier, api.updateSupplier, api.deleteSupplier, setTrashedSuppliers, 'supplier');
    const expenseCrud = createCrud(setExpenses, api.addExpense, api.updateExpense, api.deleteExpense, setTrashedExpenses, 'expense');
    
    // Other simple CRUD operations
    const updateSale = async (sale: Sale) => { await api.updateSale(sale, user); setSales(prev => prev.map(s => s.id === sale.id ? sale : s)); await logAction('update sale', sale.invoiceId); };
    const addPurchase = async (purchase: Omit<Purchase, 'id'>) => { await api.addPurchase(purchase, user); await loadAllData(); await logAction('create purchase', 'New purchase added'); };
    const addSaleReturn = async (ret: Omit<SaleReturn, 'id'>) => { await api.addSaleReturn(ret, user); await loadAllData(); await logAction('create sale return', `Return for ${ret.originalInvoiceId}`); };
    const addPurchaseReturn = async (ret: Omit<PurchaseReturn, 'id'>) => { await api.addPurchaseReturn(ret, user); await loadAllData(); await logAction('create purchase return', `Return for ${ret.originalPurchaseInvoiceId}`); };
    const addCustomerPayment = async (p: Omit<CustomerPayment, 'id'>) => { await api.addCustomerPayment(p, user); await loadAllData(); };
    const addBulkCustomerPayments = async (p: Omit<CustomerPayment, 'id'>[]) => { await api.addBulkCustomerPayments(p, user); await loadAllData(); };
    const addSupplierPayment = async (p: Omit<SupplierPayment, 'id'>) => { await api.addSupplierPayment(p, user); await loadAllData(); };
    const addStockEntry = async (s: Omit<StockEntry, 'id'>) => { await api.addStockEntry(s, user); await loadAllData(); };
    const addStockAdjustment = async (s: Omit<StockAdjustment, 'id'>) => { await api.addStockAdjustment(s, user); await loadAllData(); };
    const addStockTransfer = async (s: Omit<StockTransfer, 'id'>) => { await api.addStockTransfer(s, user); await loadAllData(); };
    const updateStockTransferStatus = async (id: string, status: StockTransfer['status']) => { await api.updateStockTransferStatus(id, status, user); await loadAllData(); };
    const addDiscount = async (d: Omit<Discount, 'id'>) => { await api.addDiscount(d, user); setDiscounts(await api.getDiscounts()); };
    const updateDiscount = async (d: Discount) => { await api.updateDiscount(d, user); setDiscounts(await api.getDiscounts()); };
    const deleteDiscount = async (id: string) => { await api.deleteDiscount(id, user); setDiscounts(await api.getDiscounts()); };
    
    const value = {
        isLoading,
        reloadData: loadAllData,
        products, customers, sales, users, suppliers, purchases, expenses, discounts, subscriptions, reminders, categories, manufacturers, units, stores, stockEntries, stockAdjustments, stockTransfers, customerGroups, customerPayments, supplierPayments, saleReturns, purchaseReturns, expenseCategories, auditLogs, licenses, prescriptions, permissions, customFieldDefinitions, attendanceRecords, shifts, appointments, institutionalClients, invoices, pendingPickups, controlledSubstanceLog, compoundingFormulas, compoundedProductLogs, mtmCases, clinicalInterventions, communicationWorkflows,
        navConfig,
        trashedProducts, trashedCustomers, trashedSales, trashedSuppliers, trashedExpenses, trashedUsers,
        activeStore, setActiveStore, cart, addToCart, updateCartQuantity, removeFromCart, clearCart, addMultipleToCart, setCart, lastSale, setLastSale,
        addProduct, updateProduct, deleteProduct, 
        addCustomer: customerCrud.add, updateCustomer: customerCrud.update, deleteCustomer: customerCrud.delete,
        addSale, updateSale,
        addUser: userCrud.add, updateUser: userCrud.update, deleteUser: userCrud.delete, verifyUserPassword: api.verifyUserPassword,
        addSupplier: supplierCrud.add, updateSupplier: supplierCrud.update, deleteSupplier: supplierCrud.delete,
        addPurchase,
        addExpense: expenseCrud.add, updateExpense: expenseCrud.update, deleteExpense: expenseCrud.delete,
        addSaleReturn, addPurchaseReturn, addCustomerPayment, addBulkCustomerPayments, addSupplierPayment, addStockEntry, addStockAdjustment, addStockTransfer, updateStockTransferStatus, addDiscount, updateDiscount, deleteDiscount,
        addSubscription: async (s: Omit<Subscription, 'id'>) => { await api.addSubscription(s, user); setSubscriptions(await api.getSubscriptions()); },
        updateSubscription: async (s: Subscription) => { await api.updateSubscription(s, user); setSubscriptions(await api.getSubscriptions()); },
        addReminder: async (r: Omit<Reminder, 'id'>) => { await api.addReminder(r, user); setReminders(await api.getReminders()); },
        updateReminder: async (r: Reminder) => { await api.updateReminder(r, user); setReminders(await api.getReminders()); },
        deleteReminder: async (id: string) => { await api.deleteReminder(id, user); setReminders(await api.getReminders()); },
        addPrescription: async (p: Omit<Prescription, 'id'>) => { await api.addPrescription(p, user); setPrescriptions(await api.getPrescriptions()); },
        // FIX: Added the 'status' property to satisfy the 'Omit<Appointment, "id">' type expected by the api call.
        addAppointment: async (a: Omit<Appointment, 'id'|'status'>) => { await api.addAppointment({ ...a, status: 'Scheduled' }, user); setAppointments(await api.getAppointments()); },
        updateAppointment: async (a: Appointment) => { await api.updateAppointment(a, user); setAppointments(await api.getAppointments()); },
        deleteAppointment: async (id: string) => { await api.deleteAppointment(id, user); setAppointments(await api.getAppointments()); },
        addCategory: async (c: Omit<Category, 'id'>) => { await api.addCategory(c, user); setCategories(await api.getCategories()); },
        updateCategory: async (c: Category) => { await api.updateCategory(c, user); setCategories(await api.getCategories()); },
        deleteCategory: async (id: string) => { await api.deleteCategory(id, user); setCategories(await api.getCategories()); },
        addManufacturer: async (m: Omit<Manufacturer, 'id'>) => { await api.addManufacturer(m, user); setManufacturers(await api.getManufacturers()); },
        updateManufacturer: async (m: Manufacturer) => { await api.updateManufacturer(m, user); setManufacturers(await api.getManufacturers()); },
        deleteManufacturer: async (id: string) => { await api.deleteManufacturer(id, user); setManufacturers(await api.getManufacturers()); },
        
        findProductBySku,
    } as any; 

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
