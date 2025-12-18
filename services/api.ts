
import { 
    Product, Customer, Sale, User, Supplier, Purchase, Expense, Discount, Subscription, 
    Reminder, Category, Manufacturer, Unit, Store, StockEntry, StockAdjustment, StockTransfer, 
    CustomerGroup, CustomerPayment, SupplierPayment, SaleReturn, PurchaseReturn, ExpenseCategory,
    AuditLog, ItemType, License, Prescription, CustomFieldDefinition,
    AttendanceRecord, Shift, Appointment, InstitutionalClient, Invoice,
    PendingControlledSubstancePickup, CompoundingFormula, CompoundedProductLog, MtmCase,
    ClinicalIntervention, CommunicationWorkflow, ControlledSubstanceLogEntry, NavGroupConfig, Page, ProductVariation, Batch,
    Settings
} from '../types';

import {
    MOCK_USERS, MOCK_STORES, MOCK_CATEGORIES, MOCK_MANUFACTURERS, MOCK_UNITS, MOCK_CUSTOMER_GROUPS,
    MOCK_CUSTOMERS, MOCK_PRODUCTS, MOCK_SALES, MOCK_SUPPLIERS, MOCK_PURCHASES, MOCK_EXPENSES, MOCK_DISCOUNTS,
    MOCK_INSTITUTIONAL_CLIENTS, MOCK_INVOICES, MOCK_PENDING_PICKUPS, MOCK_CONTROLLED_SUBSTANCE_LOG,
    MOCK_COMPOUNDING_FORMULAS, MOCK_COMPOUNDED_LOGS, MOCK_MTM_CASES, MOCK_CLINICAL_INTERVENTIONS, MOCK_COMMUNICATION_WORKFLOWS
} from '../context/MockData';
import { DEFAULT_NAV_CONFIG } from '../config/navConfig';
import { DATA_VERSION } from '../config/version';

// --- CONFIGURATION ---
const API_BASE_URL = 'http://localhost:3001/api';
const USE_BACKEND = false; // Use localStorage as database - reliable client-side storage

const delay = (ms = 200) => new Promise(res => setTimeout(res, ms));

// --- LOCAL STORAGE HELPERS ---
const getTable = <T,>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

const saveTable = <T,>(key: string, data: T) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`Error writing to localStorage key “${key}”:`, error);
    }
};

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

const DATA_VERSION_KEY = 'data-version';

export const resetData = async () => {
    localStorage.clear();
    // Re-initialize with mocks
    saveTable('users', MOCK_USERS);
    saveTable('products', MOCK_PRODUCTS);
    saveTable('customers', MOCK_CUSTOMERS);
    saveTable('stores', MOCK_STORES);
    saveTable('categories', MOCK_CATEGORIES);
    saveTable('manufacturers', MOCK_MANUFACTURERS);
    saveTable('units', MOCK_UNITS);
    saveTable('customerGroups', MOCK_CUSTOMER_GROUPS);
    saveTable('suppliers', MOCK_SUPPLIERS);
    saveTable('sales', MOCK_SALES);
    saveTable('navConfig', DEFAULT_NAV_CONFIG);
    
    // Add other mocks as needed for a full reset
    window.location.reload();
};

const initializeDataIfNeeded = () => {
    // 🚨 CRITICAL: If localStorage is completely empty (cache cleared), restore ALL default data
    const localStorageKeys = Object.keys(localStorage);
    const isLocalStorageEmpty = localStorageKeys.length === 0 ||
                               (localStorageKeys.length === 1 && localStorageKeys[0] === 'debug') ||
                               !localStorage.getItem('users');

    if (isLocalStorageEmpty) {
        console.log('🔄 localStorage empty or cleared - RESTORE ALL DEFAULT DATA');
        restoreAllDefaultData();
        return; // Skip version check on first initialization
    }

    // Version check for data structure updates
    const storedVersion = localStorage.getItem(DATA_VERSION_KEY);
    if (storedVersion !== DATA_VERSION) {
        console.log(`Data version mismatch (${storedVersion} vs ${DATA_VERSION}). Updating...`);
        // Clear and reload all default data
        localStorage.clear();
        restoreAllDefaultData();
        return;
    }

    // Ensure users table always has defaults
    const users = getTable<User[]>('users', []);
    if (users.length === 0) saveTable('users', MOCK_USERS);
};

// 🚨 Complete data restoration function
const restoreAllDefaultData = () => {
    console.log('📦 Restoring complete pharmacy system with default data...');

    // Core system data
    saveTable('users', MOCK_USERS);
    saveTable('customers', MOCK_CUSTOMERS);
    saveTable('products', MOCK_PRODUCTS);
    saveTable('sales', MOCK_SALES);
    saveTable('suppliers', MOCK_SUPPLIERS);
    saveTable('purchases', MOCK_PURCHASES);
    saveTable('expenses', MOCK_EXPENSES);
    saveTable('discounts', MOCK_DISCOUNTS);
    saveTable('categories', MOCK_CATEGORIES);
    saveTable('manufacturers', MOCK_MANUFACTURERS);
    saveTable('units', MOCK_UNITS);
    saveTable('stores', MOCK_STORES);
    saveTable('customerGroups', MOCK_CUSTOMER_GROUPS);

    // Advanced pharmacy features
    saveTable('institutionalClients', MOCK_INSTITUTIONAL_CLIENTS);
    saveTable('invoices', MOCK_INVOICES);
    saveTable('pendingPickups', MOCK_PENDING_PICKUPS);
    saveTable('controlledSubstanceLog', MOCK_CONTROLLED_SUBSTANCE_LOG);
    saveTable('compoundingFormulas', MOCK_COMPOUNDING_FORMULAS);
    saveTable('compoundedProductLogs', MOCK_COMPOUNDED_LOGS);
    saveTable('mtmCases', MOCK_MTM_CASES);
    saveTable('clinicalInterventions', MOCK_CLINICAL_INTERVENTIONS);
    saveTable('communicationWorkflows', MOCK_COMMUNICATION_WORKFLOWS);

    // 🚨 FORCE SAVE FULL NAVIGATION CONFIG 🚨
    console.log('🎯 Saving complete navigation config with all 14 menu groups...');
    saveTable('navConfig', DEFAULT_NAV_CONFIG);

    // Empty tables for user data
    saveTable('stockEntries', []);
    saveTable('stockAdjustments', []);
    saveTable('stockTransfers', []);
    saveTable('customerPayments', []);
    saveTable('supplierPayments', []);
    saveTable('saleReturns', []);
    saveTable('purchaseReturns', []);
    saveTable('expenseCategories', []);
    saveTable('auditLogs', []);
    saveTable('licenses', []);
    saveTable('prescriptions', []);
    saveTable('customFieldDefinitions', []);
    saveTable('attendanceRecords', []);
    saveTable('shifts', []);
    saveTable('appointments', []);
    saveTable('permissions', {});
    saveTable('trashedProducts', []);
    saveTable('trashedCustomers', []);
    saveTable('trashedSales', []);
    saveTable('trashedSuppliers', []);
    saveTable('trashedExpenses', []);
    saveTable('trashedUsers', []);

    // Set data version
    localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION);

    console.log('✅ Complete pharmacy system restored with 20 tables of default data');
    console.log('✅ Navigation config saved with all 14 menu groups');
};

initializeDataIfNeeded();

// --- API ENDPOINTS ---

// ✅ USE localStorage AS RELIABLE DATABASE
export async function getAllData() {
    // Try backend server first (for future database integration)
    if (USE_BACKEND) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout for server check

            const response = await fetch(`${API_BASE_URL}/all-data`, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (response.ok) {
                const serverData = await response.json();
                console.log("✅ Connected to Backend Server");
                return serverData;
            }
        } catch (e) {
            console.warn("Backend not reachable, using localStorage database.");
        }
    }

    // ✅ RELIABLE localStorage DATABASE FALLBACK
    console.log("💾 Using localStorage as database - reliable and persistent!");
    return {
        products: getTable('products', MOCK_PRODUCTS),
        customers: getTable('customers', MOCK_CUSTOMERS),
        sales: getTable('sales', MOCK_SALES),
        users: getTable('users', MOCK_USERS),
        suppliers: getTable('suppliers', MOCK_SUPPLIERS),
        purchases: getTable('purchases', MOCK_PURCHASES),
        expenses: getTable('expenses', MOCK_EXPENSES),
        discounts: getTable('discounts', MOCK_DISCOUNTS),
        subscriptions: getTable('subscriptions', []),
        reminders: getTable('reminders', []),
        categories: getTable('categories', MOCK_CATEGORIES),
        manufacturers: getTable('manufacturers', MOCK_MANUFACTURERS),
        units: getTable('units', MOCK_UNITS),
        stores: getTable('stores', MOCK_STORES),
        stockEntries: getTable('stockEntries', []),
        stockAdjustments: getTable('stockAdjustments', []),
        stockTransfers: getTable('stockTransfers', []),
        customerGroups: getTable('customerGroups', MOCK_CUSTOMER_GROUPS),
        customerPayments: getTable('customerPayments', []),
        supplierPayments: getTable('supplierPayments', []),
        saleReturns: getTable('saleReturns', []),
        purchaseReturns: getTable('purchaseReturns', []),
        expenseCategories: getTable('expenseCategories', []),
        auditLogs: getTable('auditLogs', []),
        licenses: getTable('licenses', []),
        prescriptions: getTable('prescriptions', []),
        customFieldDefinitions: getTable('customFieldDefinitions', []),
        attendanceRecords: getTable('attendanceRecords', []),
        shifts: getTable('shifts', []),
        appointments: getTable('appointments', []),
        institutionalClients: getTable('institutionalClients', MOCK_INSTITUTIONAL_CLIENTS),
        invoices: getTable('invoices', MOCK_INVOICES),
        pendingPickups: getTable('pendingPickups', MOCK_PENDING_PICKUPS),
        controlledSubstanceLog: getTable('controlledSubstanceLog', MOCK_CONTROLLED_SUBSTANCE_LOG),
        compoundingFormulas: getTable('compoundingFormulas', MOCK_COMPOUNDING_FORMULAS),
        compoundedProductLogs: getTable('compoundedProductLogs', MOCK_COMPOUNDED_LOGS),
        mtmCases: getTable('mtmCases', MOCK_MTM_CASES),
        clinicalInterventions: getTable('clinicalInterventions', MOCK_CLINICAL_INTERVENTIONS),
        communicationWorkflows: getTable('communicationWorkflows', MOCK_COMMUNICATION_WORKFLOWS),
        navConfig: getTable('navConfig', DEFAULT_NAV_CONFIG),
        permissions: getTable('permissions', {}),
        trashedProducts: getTable('trashed-products', []),
        trashedCustomers: getTable('trashed-customers', []),
        trashedSales: getTable('trashed-sales', []),
        trashedSuppliers: getTable('trashed-suppliers', []),
        trashedExpenses: getTable('trashed-expenses', []),
        trashedUsers: getTable('trashed-users', []),
    };
}

export const importData = async (data: any) => {
    try {
        // 🚨 COMPLETE SYSTEM DATA OVERWRITE 🚨
        console.log('🔄 Importing data - clearing ALL existing localStorage data...');

        // Step 1: Clear ALL existing data from localStorage
        localStorage.clear();

        // Step 2: Set data version to prevent auto-initialization
        localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION);

        // Step 3: Import each table from uploaded data, overwriting completely
        let importedTables = 0;
        Object.keys(data).forEach(key => {
            // 🚨 FORCE OVERWRITE: Each imported table completely replaces existing data
            saveTable(key, data[key]);
            importedTables++;
        });

        // Step 4: Initialize any missing tables with default data (prevents app crashes)
        const allTables = [
            'users', 'stores', 'products', 'customers', 'sales', 'suppliers', 'purchases',
            'expenses', 'categories', 'manufacturers', 'units', 'customerGroups',
            'stockEntries', 'stockAdjustments', 'stockTransfers', 'expenseCategories',
            'auditLogs', 'licenses', 'prescriptions', 'appointments', 'navConfig',
            'permissions', 'settings'
        ];

        allTables.forEach(tableKey => {
            if (!getTable(tableKey, null)) {
                // Keep essential system tables with defaults
                switch(tableKey) {
                    case 'users':
                        saveTable(tableKey, MOCK_USERS);
                        break;
                    case 'stores':
                        saveTable(tableKey, MOCK_STORES);
                        break;
                    case 'products':
                        saveTable(tableKey, MOCK_PRODUCTS);
                        break;
                    case 'customers':
                        saveTable(tableKey, MOCK_CUSTOMERS);
                        break;
                    case 'categories':
                        saveTable(tableKey, MOCK_CATEGORIES);
                        break;
                    case 'manufacturers':
                        saveTable(tableKey, MOCK_MANUFACTURERS);
                        break;
                    case 'units':
                        saveTable(tableKey, MOCK_UNITS);
                        break;
                    case 'sales':
                        saveTable(tableKey, MOCK_SALES);
                        break;
                    case 'navConfig':
                        saveTable(tableKey, DEFAULT_NAV_CONFIG);
                        break;
                    default:
                        saveTable(tableKey, []); // Empty arrays for others
                }
            }
        });

        console.log(`✅ Successfully imported ${importedTables} tables - COMPLETE SYSTEM OVERWRITE`);

        // Step 5: Force app refresh to apply new data
        console.log('🔄 Page will refresh automatically to apply imported data...');
        setTimeout(() => {
            window.location.reload();
        }, 1000); // Give time for user to see success message

        return {
            success: true,
            message: `✅ Complete system overwrite successful! Imported ${importedTables} tables. Page will refresh to apply changes.`,
            tablesImported: importedTables
        };
    } catch (e) {
        console.error('❌ Import failed:', e);
        return { success: false, message: `Import failed: ${e.message}` };
    }
}

// --- LOGGING ---
export const addAuditLog = async (action: string, details: string, userId: string, userName: string): Promise<AuditLog> => {
    const logs = getTable<AuditLog[]>('auditLogs', []);
    const newLog: AuditLog = {
        id: generateId('log'),
        timestamp: new Date().toISOString(),
        userId,
        userName,
        action,
        details
    };
    saveTable('auditLogs', [newLog, ...logs]);
    return newLog;
}

// --- PRODUCTS ---
export const addProduct = async (product: Omit<Product, 'id'>, user: User | null): Promise<Product> => {
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const newProduct = { ...product, id: generateId('prod') } as Product;
    saveTable('products', [...products, newProduct]);
    return newProduct;
}

export const updateProduct = async (product: Product, user: User | null): Promise<void> => {
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const updatedProducts = products.map(p => p.id === product.id ? product : p);
    saveTable('products', updatedProducts);
}

export const deleteProduct = async (productId: string, user: User | null): Promise<Product | undefined> => {
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const product = products.find(p => p.id === productId);
    if (product) {
        const remaining = products.filter(p => p.id !== productId);
        saveTable('products', remaining);
        
        const trash = getTable<Product[]>('trashed-products', []);
        saveTable('trashed-products', [{...product, deletedAt: new Date().toISOString()}, ...trash]);
    }
    return product;
}

// --- CUSTOMERS ---
export const addCustomer = async (customer: Omit<Customer, 'id'>, user: User | null): Promise<Customer> => {
    const customers = getTable<Customer[]>('customers', MOCK_CUSTOMERS);
    const newCustomer = { ...customer, id: generateId('cust') } as Customer;
    saveTable('customers', [...customers, newCustomer]);
    return newCustomer;
}

export const updateCustomer = async (customer: Customer, user: User | null): Promise<void> => {
    const customers = getTable<Customer[]>('customers', MOCK_CUSTOMERS);
    saveTable('customers', customers.map(c => c.id === customer.id ? customer : c));
}

export const deleteCustomer = async (customerId: string, user: User | null): Promise<Customer | undefined> => {
    const customers = getTable<Customer[]>('customers', MOCK_CUSTOMERS);
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        saveTable('customers', customers.filter(c => c.id !== customerId));
        const trash = getTable<Customer[]>('trashed-customers', []);
        saveTable('trashed-customers', [{...customer, deletedAt: new Date().toISOString()}, ...trash]);
    }
    return customer;
}

// --- SALES ---
export const addSale = async (saleData: Omit<Sale, 'id'>, user: User | null): Promise<Sale> => {
    const sales = getTable<Sale[]>('sales', MOCK_SALES);
    const newSale = { ...saleData, id: generateId('sale'), invoiceId: `INV-${Date.now().toString().slice(-6)}` } as Sale;
    saveTable('sales', [newSale, ...sales]);
    
    // Reduce Stock
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const updatedProducts = products.map(p => {
        const saleItems = newSale.products.filter(item => item.medicineId === p.id);
        if (saleItems.length === 0) return p;
        
        const newVariations = p.variations.map(v => {
            const varItem = saleItems.find(item => item.variationId === v.id);
            if (!varItem) return v;
            
            // FIFO Stock deduction logic (simplified: reduce from first batch with stock)
            let remainingQtyToDeduct = varItem.quantity;
            const newBatches = v.batches.map(b => {
                if (remainingQtyToDeduct <= 0) return b;
                const currentStoreStock = b.stockByStore[newSale.storeId] || 0;
                const deduct = Math.min(currentStoreStock, remainingQtyToDeduct);
                remainingQtyToDeduct -= deduct;
                return {
                    ...b,
                    stockByStore: { ...b.stockByStore, [newSale.storeId]: currentStoreStock - deduct }
                };
            });
            return { ...v, batches: newBatches };
        });
        return { ...p, variations: newVariations };
    });
    saveTable('products', updatedProducts);
    
    return newSale;
}

export const updateSale = async (sale: Sale, user: User | null): Promise<void> => {
    const sales = getTable<Sale[]>('sales', MOCK_SALES);
    saveTable('sales', sales.map(s => s.id === sale.id ? sale : s));
}

// --- USERS ---
export const addUser = async (userData: Omit<User, 'id'>, user: User | null): Promise<User> => {
    const users = getTable<User[]>('users', MOCK_USERS);
    const newUser = { ...userData, id: generateId('user') } as User;
    saveTable('users', [...users, newUser]);
    return newUser;
}

export const updateUser = async (updatedUser: User, user: User | null): Promise<void> => {
    const users = getTable<User[]>('users', MOCK_USERS);
    saveTable('users', users.map(u => u.id === updatedUser.id ? updatedUser : u));
}

export const deleteUser = async (userId: string, user: User | null): Promise<User | undefined> => {
    const users = getTable<User[]>('users', MOCK_USERS);
    const targetUser = users.find(u => u.id === userId);
    if (targetUser) {
        saveTable('users', users.filter(u => u.id !== userId));
        const trash = getTable<User[]>('trashed-users', []);
        saveTable('trashed-users', [{...targetUser, deletedAt: new Date().toISOString()}, ...trash]);
    }
    return targetUser;
}

export const verifyUserPassword = async (password: string): Promise<User | null> => {
    const users = getTable<User[]>('users', MOCK_USERS);
    return users.find(u => u.password === password && (u.role === 'admin' || u.role === 'pharmacist')) || null;
}

// --- SUPPLIERS ---
export const addSupplier = async (supplier: Omit<Supplier, 'id'>, user: User | null): Promise<Supplier> => {
    const suppliers = getTable<Supplier[]>('suppliers', MOCK_SUPPLIERS);
    const newSupplier = { ...supplier, id: generateId('sup') } as Supplier;
    saveTable('suppliers', [...suppliers, newSupplier]);
    return newSupplier;
}

export const updateSupplier = async (supplier: Supplier, user: User | null): Promise<void> => {
    const suppliers = getTable<Supplier[]>('suppliers', MOCK_SUPPLIERS);
    saveTable('suppliers', suppliers.map(s => s.id === supplier.id ? supplier : s));
}

export const deleteSupplier = async (supplierId: string, user: User | null): Promise<Supplier | undefined> => {
    const suppliers = getTable<Supplier[]>('suppliers', MOCK_SUPPLIERS);
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
        saveTable('suppliers', suppliers.filter(s => s.id !== supplierId));
        const trash = getTable<Supplier[]>('trashed-suppliers', []);
        saveTable('trashed-suppliers', [{...supplier, deletedAt: new Date().toISOString()}, ...trash]);
    }
    return supplier;
}

// --- EXPENSES ---
export const addExpense = async (expense: Omit<Expense, 'id'>, user: User | null): Promise<Expense> => {
    const expenses = getTable<Expense[]>('expenses', MOCK_EXPENSES);
    const newExpense = { ...expense, id: generateId('exp') } as Expense;
    saveTable('expenses', [...expenses, newExpense]);
    return newExpense;
}

export const updateExpense = async (expense: Expense, user: User | null): Promise<void> => {
    const expenses = getTable<Expense[]>('expenses', MOCK_EXPENSES);
    saveTable('expenses', expenses.map(e => e.id === expense.id ? expense : e));
}

export const deleteExpense = async (expenseId: string, user: User | null): Promise<Expense | undefined> => {
    const expenses = getTable<Expense[]>('expenses', MOCK_EXPENSES);
    const expense = expenses.find(e => e.id === expenseId);
    if (expense) {
        saveTable('expenses', expenses.filter(e => e.id !== expenseId));
        const trash = getTable<Expense[]>('trashed-expenses', []);
        saveTable('trashed-expenses', [{...expense, deletedAt: new Date().toISOString()}, ...trash]);
    }
    return expense;
}

// --- PURCHASES ---
export const addPurchase = async (purchase: Omit<Purchase, 'id'>, user: User | null): Promise<void> => {
    const purchases = getTable<Purchase[]>('purchases', MOCK_PURCHASES);
    const newPurchase = { ...purchase, id: generateId('pur') } as Purchase;
    saveTable('purchases', [...purchases, newPurchase]);
    
    // Increase Stock
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const updatedProducts = products.map(p => {
        const purchaseItems = newPurchase.products.filter(item => item.medicineId === p.id);
        if (purchaseItems.length === 0) return p;
        
        const newVariations = p.variations.map(v => {
            const varItem = purchaseItems.find(item => item.variationId === v.id);
            if (!varItem) return v;
            
            // Add new batch
            const newBatch: Batch = {
                id: generateId('batch'),
                batchNumber: varItem.batchNumber,
                expiryDate: varItem.expiryDate,
                costPrice: varItem.unitCost,
                stockByStore: { [newPurchase.storeId]: varItem.quantity }
            };
            return { ...v, batches: [...v.batches, newBatch], costPrice: varItem.unitCost }; // Update latest cost price
        });
        return { ...p, variations: newVariations };
    });
    saveTable('products', updatedProducts);
}

// --- RETURNS ---
export const addSaleReturn = async (returnData: Omit<SaleReturn, 'id'>, user: User | null): Promise<void> => {
    const returns = getTable<SaleReturn[]>('saleReturns', []);
    saveTable('saleReturns', [...returns, { ...returnData, id: generateId('ret') }]);
    // Logic to increase stock back would go here
}

export const addPurchaseReturn = async (returnData: Omit<PurchaseReturn, 'id'>, user: User | null): Promise<void> => {
    const returns = getTable<PurchaseReturn[]>('purchaseReturns', []);
    saveTable('purchaseReturns', [...returns, { ...returnData, id: generateId('pret') }]);
    // Logic to decrease stock would go here
}

// --- PAYMENTS ---
export const addCustomerPayment = async (payment: Omit<CustomerPayment, 'id'>, user: User | null): Promise<void> => {
    const payments = getTable<CustomerPayment[]>('customerPayments', []);
    saveTable('customerPayments', [...payments, { ...payment, id: generateId('pay') }]);
}

export const addBulkCustomerPayments = async (paymentsData: Omit<CustomerPayment, 'id'>[], user: User | null): Promise<void> => {
    const payments = getTable<CustomerPayment[]>('customerPayments', []);
    const newPayments = paymentsData.map(p => ({ ...p, id: generateId('pay') }));
    saveTable('customerPayments', [...payments, ...newPayments]);
}

export const addSupplierPayment = async (payment: Omit<SupplierPayment, 'id'>, user: User | null): Promise<void> => {
    const payments = getTable<SupplierPayment[]>('supplierPayments', []);
    saveTable('supplierPayments', [...payments, { ...payment, id: generateId('spay') }]);
}

// --- STOCK OPS ---
export const addStockEntry = async (entry: Omit<StockEntry, 'id'>, user: User | null): Promise<void> => {
    const entries = getTable<StockEntry[]>('stockEntries', []);
    saveTable('stockEntries', [...entries, { ...entry, id: generateId('entry') }]);

    // Increase Stock
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const updatedProducts = products.map(p => {
        if (p.id !== entry.productId) return p;

        const newVariations = p.variations.map(v => {
            if (v.id !== entry.variationId) return v;

            // Add new batch
            const newBatch: Batch = {
                id: generateId('batch'),
                batchNumber: entry.batchNumber,
                expiryDate: entry.expiryDate,
                costPrice: entry.costPrice,
                stockByStore: { [entry.storeId]: entry.quantity }
            };
            return { ...v, batches: [...v.batches, newBatch], costPrice: entry.costPrice }; // Update latest cost price
        });
        return { ...p, variations: newVariations };
    });
    saveTable('products', updatedProducts);
}

export const addStockAdjustment = async (adjustment: Omit<StockAdjustment, 'id'>, user: User | null): Promise<void> => {
    const adjustments = getTable<StockAdjustment[]>('stockAdjustments', []);
    saveTable('stockAdjustments', [...adjustments, { ...adjustment, id: generateId('adj') }]);
    
    // Update Product Stock
    const products = getTable<Product[]>('products', MOCK_PRODUCTS);
    const updatedProducts = products.map(p => {
        if (p.id !== adjustment.medicineId) return p;
        const newVariations = p.variations.map(v => {
            if (v.id !== adjustment.variationId) return v;
            // Adjust from first available batch for now
            if (v.batches.length > 0) {
                 const newBatches = [...v.batches];
                 const batch = newBatches[0];
                 const currentStock = batch.stockByStore[adjustment.storeId] || 0;
                 const newStock = adjustment.type === 'addition' ? currentStock + adjustment.quantity : Math.max(0, currentStock - adjustment.quantity);
                 newBatches[0] = { ...batch, stockByStore: { ...batch.stockByStore, [adjustment.storeId]: newStock } };
                 return { ...v, batches: newBatches };
            }
            return v;
        });
        return { ...p, variations: newVariations };
    });
    saveTable('products', updatedProducts);
}

export const addStockTransfer = async (transfer: Omit<StockTransfer, 'id'>, user: User | null): Promise<void> => {
    const transfers = getTable<StockTransfer[]>('stockTransfers', []);
    saveTable('stockTransfers', [...transfers, { ...transfer, id: generateId('trans') }]);
    // Stock deduction from source happens immediately or on approval? Assuming 'pending' status doesn't move stock yet.
}

export const updateStockTransferStatus = async (id: string, status: StockTransfer['status'], user: User | null): Promise<void> => {
    const transfers = getTable<StockTransfer[]>('stockTransfers', []);
    const transfer = transfers.find(t => t.id === id);
    if (transfer && transfer.status !== 'completed' && status === 'completed') {
        // Move stock
        const products = getTable<Product[]>('products', MOCK_PRODUCTS);
        const updatedProducts = products.map(p => {
            if(p.id !== transfer.medicineId) return p;
            const newVariations = p.variations.map(v => {
                 if (v.id !== transfer.variationId) return v;
                 // Simplistic transfer: take from source batches, add to destination (new batch or existing)
                 // This requires complex batch logic. Simplified:
                 const newBatches = v.batches.map(b => {
                     const sourceStock = b.stockByStore[transfer.fromLocationId] || 0;
                     if(sourceStock > 0) {
                         // Transfer logic omitted for brevity, assuming simple decrement/increment on same batch object for now (shared batch pool)
                         return {
                             ...b,
                             stockByStore: {
                                 ...b.stockByStore,
                                 [transfer.fromLocationId]: Math.max(0, sourceStock - transfer.quantity),
                                 [transfer.toLocationId]: (b.stockByStore[transfer.toLocationId] || 0) + transfer.quantity
                             }
                         }
                     }
                     return b;
                 });
                 return { ...v, batches: newBatches };
            });
            return { ...p, variations: newVariations };
        });
        saveTable('products', updatedProducts);
    }
    
    saveTable('stockTransfers', transfers.map(t => t.id === id ? { ...t, status } : t));
}

// --- DISCOUNTS ---
export const getDiscounts = async () => getTable<Discount[]>('discounts', MOCK_DISCOUNTS);
export const addDiscount = async (d: Omit<Discount, 'id'>, user: User | null) => saveTable('discounts', [...await getDiscounts(), { ...d, id: generateId('disc') }]);
export const updateDiscount = async (d: Discount, user: User | null) => saveTable('discounts', (await getDiscounts()).map(x => x.id === d.id ? d : x));
export const deleteDiscount = async (id: string, user: User | null) => saveTable('discounts', (await getDiscounts()).filter(x => x.id !== id));

// --- SUBSCRIPTIONS ---
export const getSubscriptions = async () => getTable<Subscription[]>('subscriptions', []);
export const addSubscription = async (s: Omit<Subscription, 'id'>, user: User | null) => saveTable('subscriptions', [...await getSubscriptions(), { ...s, id: generateId('sub') }]);
export const updateSubscription = async (s: Subscription, user: User | null) => saveTable('subscriptions', (await getSubscriptions()).map(x => x.id === s.id ? s : x));

// --- REMINDERS ---
export const getReminders = async () => getTable<Reminder[]>('reminders', []);
export const addReminder = async (r: Omit<Reminder, 'id'>, user: User | null) => saveTable('reminders', [...await getReminders(), { ...r, id: generateId('rem') }]);
export const updateReminder = async (r: Reminder, user: User | null) => saveTable('reminders', (await getReminders()).map(x => x.id === r.id ? r : x));
export const deleteReminder = async (id: string, user: User | null) => saveTable('reminders', (await getReminders()).filter(x => x.id !== id));

// --- PRESCRIPTIONS ---
export const getPrescriptions = async () => getTable<Prescription[]>('prescriptions', []);
export const addPrescription = async (p: Omit<Prescription, 'id'>, user: User | null) => saveTable('prescriptions', [...await getPrescriptions(), { ...p, id: generateId('rx') }]);

// --- APPOINTMENTS ---
export const getAppointments = async () => getTable<Appointment[]>('appointments', []);
export const addAppointment = async (a: Omit<Appointment, 'id'>, user: User | null) => saveTable('appointments', [...await getAppointments(), { ...a, id: generateId('appt') }]);
export const updateAppointment = async (a: Appointment, user: User | null) => saveTable('appointments', (await getAppointments()).map(x => x.id === a.id ? a : x));
export const deleteAppointment = async (id: string, user: User | null) => saveTable('appointments', (await getAppointments()).filter(x => x.id !== id));

// --- SETTINGS LISTS ---
export const getCategories = async () => getTable<Category[]>('categories', MOCK_CATEGORIES);
export const addCategory = async (c: Omit<Category, 'id'>, user: User | null) => saveTable('categories', [...await getCategories(), { ...c, id: generateId('cat') }]);
export const updateCategory = async (c: Category, user: User | null) => saveTable('categories', (await getCategories()).map(x => x.id === c.id ? c : x));
export const deleteCategory = async (id: string, user: User | null) => saveTable('categories', (await getCategories()).filter(x => x.id !== id));

export const getManufacturers = async () => getTable<Manufacturer[]>('manufacturers', MOCK_MANUFACTURERS);
export const addManufacturer = async (m: Omit<Manufacturer, 'id'>, user: User | null) => saveTable('manufacturers', [...await getManufacturers(), { ...m, id: generateId('man') }]);
export const updateManufacturer = async (m: Manufacturer, user: User | null) => saveTable('manufacturers', (await getManufacturers()).map(x => x.id === m.id ? m : x));
export const deleteManufacturer = async (id: string, user: User | null) => saveTable('manufacturers', (await getManufacturers()).filter(x => x.id !== id));

export const getUnits = async () => getTable<Unit[]>('units', MOCK_UNITS);
export const addUnit = async (u: Omit<Unit, 'id'>, user: User | null) => saveTable('units', [...await getUnits(), { ...u, id: generateId('unit') }]);
export const updateUnit = async (u: Unit, user: User | null) => saveTable('units', (await getUnits()).map(x => x.id === u.id ? u : x));
export const deleteUnit = async (id: string, user: User | null) => saveTable('units', (await getUnits()).filter(x => x.id !== id));

export const getStores = async () => getTable<Store[]>('stores', MOCK_STORES);
export const addStore = async (s: Omit<Store, 'id'>, user: User | null) => saveTable('stores', [...await getStores(), { ...s, id: generateId('store') }]);
export const updateStore = async (s: Store, user: User | null) => saveTable('stores', (await getStores()).map(x => x.id === s.id ? s : x));
export const deleteStore = async (id: string, user: User | null) => saveTable('stores', (await getStores()).filter(x => x.id !== id));

export const getCustomerGroups = async () => getTable<CustomerGroup[]>('customerGroups', MOCK_CUSTOMER_GROUPS);
export const addCustomerGroup = async (g: Omit<CustomerGroup, 'id'>, user: User | null) => saveTable('customerGroups', [...await getCustomerGroups(), { ...g, id: generateId('grp') }]);
export const updateCustomerGroup = async (g: CustomerGroup, user: User | null) => saveTable('customerGroups', (await getCustomerGroups()).map(x => x.id === g.id ? g : x));
export const deleteCustomerGroup = async (id: string, user: User | null) => saveTable('customerGroups', (await getCustomerGroups()).filter(x => x.id !== id));

export const getExpenseCategories = async () => getTable<ExpenseCategory[]>('expenseCategories', []);
export const addExpenseCategory = async (c: Omit<ExpenseCategory, 'id'>, user: User | null) => saveTable('expenseCategories', [...await getExpenseCategories(), { ...c, id: generateId('excat') }]);
export const updateExpenseCategory = async (c: ExpenseCategory, user: User | null) => saveTable('expenseCategories', (await getExpenseCategories()).map(x => x.id === c.id ? c : x));
export const deleteExpenseCategory = async (id: string, user: User | null) => saveTable('expenseCategories', (await getExpenseCategories()).filter(x => x.id !== id));

export const getLicenses = async () => getTable<License[]>('licenses', []);
export const addLicense = async (l: Omit<License, 'id'>, user: User | null) => saveTable('licenses', [...await getLicenses(), { ...l, id: generateId('lic') }]);
export const updateLicense = async (l: License, user: User | null) => saveTable('licenses', (await getLicenses()).map(x => x.id === l.id ? l : x));

// --- SYSTEM ---
export const updatePermissions = async (role: string, permissions: Page[]) => {
    const perms = getTable('permissions', {});
    saveTable('permissions', { ...perms, [role]: permissions });
}

export const updateNavConfig = async (config: NavGroupConfig[]) => {
    saveTable('navConfig', config);
}

export const addCustomFieldDefinition = async (field: Omit<CustomFieldDefinition, 'id'>): Promise<CustomFieldDefinition> => {
    const fields = getTable<CustomFieldDefinition[]>('customFieldDefinitions', []);
    const newField = { ...field, id: generateId('cf') };
    saveTable('customFieldDefinitions', [...fields, newField]);
    return newField;
}

export const updateCustomFieldDefinition = async (field: CustomFieldDefinition) => {
    const fields = getTable<CustomFieldDefinition[]>('customFieldDefinitions', []);
    saveTable('customFieldDefinitions', fields.map(f => f.id === field.id ? field : f));
}

export const deleteCustomFieldDefinition = async (id: string) => {
    const fields = getTable<CustomFieldDefinition[]>('customFieldDefinitions', []);
    saveTable('customFieldDefinitions', fields.filter(f => f.id !== id));
}

// --- TRASH OPS ---
export const restoreItem = async (itemId: string, itemType: ItemType, user: User | null = null) => {
    // Generic logic: find in trash table, move to main table
    const trashKey = `trashed-${itemType.toLowerCase()}s`;
    const mainKey = `${itemType.toLowerCase()}s`;
    const trash = getTable<any[]>(trashKey, []);
    const item = trash.find(i => i.id === itemId);
    if(item) {
        const { deletedAt, ...rest } = item;
        const main = getTable<any[]>(mainKey, []);
        saveTable(mainKey, [...main, rest]);
        saveTable(trashKey, trash.filter(i => i.id !== itemId));
    }
}

export const permanentlyDeleteItem = async (itemId: string, itemType: ItemType, user: User | null = null) => {
    const trashKey = `trashed-${itemType.toLowerCase()}s`;
    const trash = getTable<any[]>(trashKey, []);
    saveTable(trashKey, trash.filter(i => i.id !== itemId));
}

// --- HR & OTHER ---
export const clockInOut = async (userId: string, userName: string, storeId: string) => {
    const records = getTable<AttendanceRecord[]>('attendanceRecords', []);
    const today = new Date().toISOString().split('T')[0];
    const activeRecordIndex = records.findIndex(r => r.userId === userId && r.date === today && !r.clockOutTime);
    
    if (activeRecordIndex !== -1) {
        // Clock Out
        records[activeRecordIndex].clockOutTime = new Date().toISOString();
        saveTable('attendanceRecords', records);
    } else {
        // Clock In
        const newRecord: AttendanceRecord = {
            id: generateId('att'),
            userId,
            userName,
            date: today,
            clockInTime: new Date().toISOString(),
            storeId
        };
        saveTable('attendanceRecords', [...records, newRecord]);
    }
}

export const addInstitutionalClient = async (client: Omit<InstitutionalClient, 'id'>, user: User | null) => {
    const clients = getTable<InstitutionalClient[]>('institutionalClients', MOCK_INSTITUTIONAL_CLIENTS);
    saveTable('institutionalClients', [...clients, { ...client, id: generateId('ic') }]);
}
export const updateInstitutionalClient = async (client: InstitutionalClient, user: User | null) => {
     const clients = getTable<InstitutionalClient[]>('institutionalClients', MOCK_INSTITUTIONAL_CLIENTS);
     saveTable('institutionalClients', clients.map(c => c.id === client.id ? client : c));
}
export const deleteInstitutionalClient = async (id: string, user: User | null) => {
    const clients = getTable<InstitutionalClient[]>('institutionalClients', MOCK_INSTITUTIONAL_CLIENTS);
    saveTable('institutionalClients', clients.filter(c => c.id !== id));
}

export const addInvoice = async (invoice: Omit<Invoice, 'id'>, user: User | null) => {
    const invoices = getTable<Invoice[]>('invoices', MOCK_INVOICES);
    saveTable('invoices', [...invoices, { ...invoice, id: generateId('inv') }]);
}
export const updateInvoice = async (invoice: Invoice, user: User | null) => {
    const invoices = getTable<Invoice[]>('invoices', MOCK_INVOICES);
    saveTable('invoices', invoices.map(i => i.id === invoice.id ? invoice : i));
}

export const dispenseControlledSubstance = async (pickupId: string, signatureDataUrl: string, patientSignatureName: string) => {
    // 1. Log transaction
    const log = getTable<ControlledSubstanceLogEntry[]>('controlledSubstanceLog', MOCK_CONTROLLED_SUBSTANCE_LOG);
    const pickups = getTable<PendingControlledSubstancePickup[]>('pendingPickups', MOCK_PENDING_PICKUPS);
    
    const pickup = pickups.find(p => p.id === pickupId);
    if(pickup) {
        const newEntry: ControlledSubstanceLogEntry = {
            id: generateId('csl'),
            timestamp: new Date().toISOString(),
            productId: pickup.productId,
            productName: pickup.productName,
            variationId: pickup.variationId,
            variationName: pickup.variationName,
            transactionType: 'Dispense',
            quantityChange: 0, // Stock was already deducted at sale, this confirms pickup
            stockBefore: 0, // Placeholder
            stockAfter: 0, // Placeholder
            referenceId: pickup.saleInvoiceId,
            userId: 'current-user', // Should come from context
            userName: 'Current User',
            storeId: 'store-1',
            patientSignatureName,
            signatureDataUrl
        };
        saveTable('controlledSubstanceLog', [newEntry, ...log]);
        
        // 2. Remove from pending
        saveTable('pendingPickups', pickups.filter(p => p.id !== pickupId));
    }
}

export const addCompoundingFormula = async (formula: Omit<CompoundingFormula, 'id'>, user: User | null) => {
    const formulas = getTable<CompoundingFormula[]>('compoundingFormulas', MOCK_COMPOUNDING_FORMULAS);
    saveTable('compoundingFormulas', [...formulas, { ...formula, id: generateId('form') }]);
}

export const addClinicalIntervention = async (intervention: Omit<ClinicalIntervention, 'id'>, user: User | null) => {
    const interventions = getTable<ClinicalIntervention[]>('clinicalInterventions', MOCK_CLINICAL_INTERVENTIONS);
    saveTable('clinicalInterventions', [...interventions, { ...intervention, id: generateId('ci') }]);
}

export const toggleCommunicationWorkflow = async (workflowId: string) => {
    const workflows = getTable<CommunicationWorkflow[]>('communicationWorkflows', MOCK_COMMUNICATION_WORKFLOWS);
    saveTable('communicationWorkflows', workflows.map(w => w.id === workflowId ? { ...w, isActive: !w.isActive } : w));
}
