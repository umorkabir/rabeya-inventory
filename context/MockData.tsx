import { Product, Customer, Sale, User, Supplier, Purchase, Expense, Discount, Category, Manufacturer, Store, CustomerGroup, Unit, InstitutionalClient, Invoice, PendingControlledSubstancePickup, CompoundingFormula, CompoundedProductLog, MtmCase, ClinicalIntervention, CommunicationWorkflow, ControlledSubstanceLogEntry } from '../types';

export const MOCK_USERS: User[] = [
  { id: 'user-1', name: 'Admin User', email: 'admin@test.com', password: 'password', role: 'admin', isActive: true, customFields: {} },
  { id: 'user-2', name: 'Cashier User', email: 'cashier@test.com', password: 'password', role: 'cashier', isActive: true, customFields: {} },
  { id: 'user-3', name: 'Pharmacist User', email: 'pharmacist@test.com', password: 'password', role: 'pharmacist', isActive: true, customFields: {} },
  { id: 'user-4', name: 'Developer User', email: 'developer@test.com', password: 'password', role: 'developer', isActive: true, customFields: {} },
];

export const MOCK_STORES: Store[] = [
  { id: 'store-1', name: 'Main Branch' },
  { id: 'store-2', name: 'Downtown Branch' },
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Pain Relief' },
  { id: 'cat-2', name: 'Allergy & Sinus' },
  { id: 'cat-3', name: 'Controlled Substance'},
];

export const MOCK_MANUFACTURERS: Manufacturer[] = [
  { id: 'man-1', name: 'Johnson & Johnson' },
  { id: 'man-2', name: 'Pfizer' },
  { id: 'man-3', name: 'Purdue Pharma'},
];

export const MOCK_UNITS: Unit[] = [
    { id: 'unit-1', name: 'pcs' },
    { id: 'unit-2', name: 'bottle' },
];

export const MOCK_CUSTOMER_GROUPS: CustomerGroup[] = [
    { id: 'cg-1', name: 'General' },
    { id: 'cg-2', name: 'Wholesale' },
];

export const MOCK_CUSTOMERS: Customer[] = [
    { id: 'cust-walkin', name: 'Walk-in Customer', phone: 'N/A', email: '', address: '', businessName: '', taxNumber: '', groupId: 'cg-1', payTerm: 'On Receipt', joinDate: '2023-01-01T10:00:00Z', openingBalance: 0, creditLimit: 0, customId: 'C-WALKIN', customFields: {}, loyaltyPoints: 0 },
    { id: 'cust-1', name: 'John Doe', phone: '555-1234', email: 'john@example.com', address: '123 Main St', businessName: '', taxNumber: '', groupId: 'cg-1', payTerm: 'On Receipt', joinDate: '2023-01-15T10:00:00Z', openingBalance: 0, creditLimit: 500, customId: 'C001', customFields: {}, loyaltyPoints: 250 },
    { id: 'cust-2', name: 'Jane Smith', phone: '555-5678', email: 'jane@example.com', address: '456 Oak Ave', businessName: '', taxNumber: '', groupId: 'cg-2', payTerm: 'Net 30', joinDate: '2023-02-20T11:00:00Z', openingBalance: 100, creditLimit: 2000, customId: 'C002', customFields: {}, loyaltyPoints: 1200 },
];

export const MOCK_PRODUCTS: Product[] = [
    {
        id: 'prod-1', name: 'Tylenol Extra Strength', brand: 'Johnson & Johnson', category: 'Pain Relief',
        genericName: 'Acetaminophen', strength: '500mg', dosageForm: 'Caplets', medicineType: 'OTC', shelfLocation: 'A1', isTaxable: true, customFields: {},
        variations: [{
            id: 'var-1', name: '50 Caplets', sku: 'TYL500-50', mrp: 10.99, costPrice: 6.50, reorderPoint: 10, customFields: {},
            batches: [{ id: 'b-1', expiryDate: '2025-12-31', costPrice: 6.50, stockByStore: { 'store-1': 25, 'store-2': 15 } }]
        }]
    },
    {
        id: 'prod-2', name: 'Zyrtec 24 Hour', brand: 'Pfizer', category: 'Allergy & Sinus',
        genericName: 'Cetirizine HCl', strength: '10mg', dosageForm: 'Tablets', medicineType: 'OTC', shelfLocation: 'A2', isTaxable: true, customFields: {},
        variations: [{
            id: 'var-2', name: '30 Tablets', sku: 'ZYR10-30', mrp: 19.99, costPrice: 12.00, reorderPoint: 5, customFields: {},
            batches: [{ id: 'b-2', expiryDate: '2026-06-30', costPrice: 12.00, stockByStore: { 'store-1': 8, 'store-2': 12 } }]
        }]
    },
    {
        id: 'prod-3', name: 'OxyContin', brand: 'Purdue Pharma', category: 'Controlled Substance',
        genericName: 'Oxycodone', strength: '40mg', dosageForm: 'Tablets', medicineType: 'Prescription', shelfLocation: 'C1-LOCKED', isTaxable: true, isControlled: true, customFields: {},
        variations: [{
            id: 'var-3', name: '100 Tablets', sku: 'OXY40-100', mrp: 350.00, costPrice: 200.00, reorderPoint: 5, customFields: {},
            batches: [{ id: 'b-3', expiryDate: '2025-08-31', costPrice: 200.00, stockByStore: { 'store-1': 10, 'store-2': 4 } }]
        }]
    }
];


export const MOCK_SALES: Sale[] = [
    {
        id: 'sale-1', invoiceId: 'INV-001', date: '2024-07-20T14:30:00Z', storeId: 'store-1',
        customerId: 'cust-1', customerName: 'John Doe',
        products: [{ medicineId: 'prod-1', medicineName: 'Tylenol Extra Strength', variationId: 'var-1', variationName: '50 Caplets', quantity: 1, unitPrice: 10.99, unitCost: 6.50 }],
        subtotal: 10.99, amount: 11.54, taxAmount: 0.55, totalPaid: 12.00, paymentMethod: 'Cash',
        paymentStatus: 'Paid', status: 'Completed', shippingStatus: 'Delivered', soldBy: 'Admin User', customFields: {}
    },
    {
        id: 'sale-2', invoiceId: 'INV-002', date: '2024-07-21T10:00:00Z', storeId: 'store-1',
        customerId: 'cust-2', customerName: 'Jane Smith',
        products: [
            { medicineId: 'prod-1', medicineName: 'Tylenol Extra Strength', variationId: 'var-1', variationName: '50 Caplets', quantity: 2, unitPrice: 10.99, unitCost: 6.50 },
            { medicineId: 'prod-2', medicineName: 'Zyrtec 24 Hour', variationId: 'var-2', variationName: '30 Tablets', quantity: 1, unitPrice: 19.99, unitCost: 12.00 }
        ],
        subtotal: 41.97, amount: 44.07, taxAmount: 2.10, totalPaid: 45.00, paymentMethod: 'Card',
        paymentStatus: 'Paid', status: 'Completed', shippingStatus: 'Delivered', soldBy: 'Cashier User', customFields: {}
    },
    {
        id: 'sale-3', invoiceId: 'INV-003', date: new Date().toISOString(), storeId: 'store-1',
        customerId: 'cust-1', customerName: 'John Doe',
        products: [{ medicineId: 'prod-3', medicineName: 'OxyContin', variationId: 'var-3', variationName: '100 Tablets', quantity: 1, unitPrice: 350.00, unitCost: 200.00 }],
        subtotal: 350.00, amount: 367.50, taxAmount: 17.50, totalPaid: 367.50, paymentMethod: 'Card',
        paymentStatus: 'Paid', status: 'Completed', shippingStatus: 'Delivered', soldBy: 'Pharmacist User', customFields: {}
    }
];

export const MOCK_SUPPLIERS: Supplier[] = [];
export const MOCK_PURCHASES: Purchase[] = [];
export const MOCK_EXPENSES: Expense[] = [];
export const MOCK_DISCOUNTS: Discount[] = [];

export const MOCK_INSTITUTIONAL_CLIENTS: InstitutionalClient[] = [
  { id: 'ic-1', name: 'Golden Years Nursing Home', contactPerson: 'Sarah Connor', contactEmail: 'sconnor@goldenyears.com', phone: '555-2001', billingAddress: '101 Future Rd, Cyber City', paymentTerms: 'Net 30', customFields: {} },
  { id: 'ic-2', name: 'Downtown Urgent Care', contactPerson: 'Dr. John Carter', contactEmail: 'jcarter@downtownuc.com', phone: '555-2002', billingAddress: '202 Medical Plaza, Metroville', paymentTerms: 'Due on receipt', customFields: {} },
];

export const MOCK_INVOICES: Invoice[] = [
  { id: 'inv-b2b-001', invoiceNumber: 'INV-2024-001', clientId: 'ic-1', clientName: 'Golden Years Nursing Home', invoiceDate: '2024-07-01', dueDate: '2024-07-31', lineItems: [{ description: 'Bulk medication supply - July', quantity: 1, unitPrice: 4500, total: 4500 }], subtotal: 4500, tax: 225, total: 4725, amountPaid: 0, status: 'Sent', customFields: {} },
  { id: 'inv-b2b-002', invoiceNumber: 'INV-2024-002', clientId: 'ic-2', clientName: 'Downtown Urgent Care', invoiceDate: '2024-06-15', dueDate: '2024-06-15', lineItems: [{ description: 'Restock surgical masks', quantity: 500, unitPrice: 0.5, total: 250 }, { description: 'Antibiotic course supply', quantity: 20, unitPrice: 15, total: 300 }], subtotal: 550, tax: 27.5, total: 577.5, amountPaid: 577.5, status: 'Paid', customFields: {} },
  { id: 'inv-b2b-003', invoiceNumber: 'INV-2024-003', clientId: 'ic-1', clientName: 'Golden Years Nursing Home', invoiceDate: '2024-06-01', dueDate: '2024-07-01', lineItems: [{ description: 'Bulk medication supply - June', quantity: 1, unitPrice: 4200, total: 4200 }], subtotal: 4200, tax: 210, total: 4410, amountPaid: 0, status: 'Overdue', customFields: {} },
];

export const MOCK_PENDING_PICKUPS: PendingControlledSubstancePickup[] = [
    {
        id: 'pickup-1',
        saleId: 'sale-3',
        saleInvoiceId: 'INV-003',
        patientName: 'John Doe',
        productId: 'prod-3',
        productName: 'OxyContin',
        variationId: 'var-3',
        variationName: '100 Tablets',
        quantity: 1,
    }
];

export const MOCK_CONTROLLED_SUBSTANCE_LOG: ControlledSubstanceLogEntry[] = [
    { id: 'csl-1', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), productId: 'prod-3', productName: 'OxyContin', variationId: 'var-3', variationName: '100 Tablets', transactionType: 'Sale', quantityChange: -1, stockBefore: 11, stockAfter: 10, referenceId: 'INV-003', userId: 'user-3', userName: 'Pharmacist User', storeId: 'store-1' },
    { id: 'csl-2', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), productId: 'prod-3', productName: 'OxyContin', variationId: 'var-3', variationName: '100 Tablets', transactionType: 'Adjustment (subtraction)', quantityChange: -1, stockBefore: 12, stockAfter: 11, referenceId: 'Damaged during count', userId: 'user-1', userName: 'Admin User', storeId: 'store-1' },
    { id: 'csl-3', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), productId: 'prod-3', productName: 'OxyContin', variationId: 'var-3', variationName: '100 Tablets', transactionType: 'Purchase', quantityChange: 10, stockBefore: 2, stockAfter: 12, referenceId: 'PUR-CS-001', userId: 'user-1', userName: 'Admin User', storeId: 'store-1' },
];

export const MOCK_COMPOUNDING_FORMULAS: CompoundingFormula[] = [
    { id: 'cf-1', name: 'Magic Mouthwash', instructions: 'Mix all ingredients thoroughly. Swish and spit.', ingredients: [
        { name: 'Lidocaine 2%', quantity: 30, unit: 'mL' },
        { name: 'Diphenhydramine 12.5mg/5mL', quantity: 60, unit: 'mL' },
        { name: 'Nystatin Suspension', quantity: 60, unit: 'mL' },
        { name: 'Maalox', quantity: 0, unit: 'qs' },
    ], customFields: {} },
    { id: 'cf-2', name: 'Topical Pain Cream', instructions: 'Levigate powders, then incorporate into cream base.', ingredients: [
        { name: 'Ketoprofen Powder', quantity: 10, unit: 'g' },
        { name: 'Lidocaine HCl Powder', quantity: 5, unit: 'g' },
        { name: 'VersaBase Cream', quantity: 85, unit: 'g' },
    ], customFields: {} },
];

export const MOCK_COMPOUNDED_LOGS: CompoundedProductLog[] = [
    { id: 'cpl-1', date: new Date().toISOString(), formulaId: 'cf-1', formulaName: 'Magic Mouthwash', ingredientsUsed: [{name: 'Lidocaine 2%', lotNumber: 'LIDO2-A123'}, {name: 'Nystatin', lotNumber: 'NYS-B456'}], beyondUseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), preparedBy: 'Pharmacist User', verifiedBy: 'Admin User', customFields: {} }
];

export const MOCK_MTM_CASES: MtmCase[] = [
    { id: 'mtm-1', customerId: 'cust-2', customerName: 'Jane Smith', status: 'Needs CMR', nextReviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), customFields: {} },
    { id: 'mtm-2', customerId: 'cust-1', customerName: 'John Doe', status: 'Follow-up Required', nextReviewDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), lastInterventionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), customFields: {} },
];

export const MOCK_CLINICAL_INTERVENTIONS: ClinicalIntervention[] = [
    { id: 'ci-1', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), customerId: 'cust-1', customerName: 'John Doe', problem: 'Potential drug interaction between new prescription and OTC.', actionTaken: 'Contacted prescriber to recommend alternative.', outcome: 'Prescriber changed medication. Patient notified.', pharmacistId: 'user-3', pharmacistName: 'Pharmacist User', customFields: {} }
];

export const MOCK_COMMUNICATION_WORKFLOWS: CommunicationWorkflow[] = [
  { id: 'cw-1', name: 'refill_reminders', description: 'refill_reminders_desc', isActive: true, customFields: {} },
  { id: 'cw-2', name: 'prescription_ready_alerts', description: 'prescription_ready_alerts_desc', isActive: true, customFields: {} },
  { id: 'cw-3', name: 'happy_birthday_messages', description: 'happy_birthday_messages_desc', isActive: false, customFields: {} },
  { id: 'cw-4', name: 'welcome_messages', description: 'welcome_messages_desc', isActive: true, customFields: {} },
];
