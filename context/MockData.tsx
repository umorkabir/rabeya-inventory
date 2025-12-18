import { Product, Customer, Sale, User, Supplier, Purchase, Expense, Discount, Category, Manufacturer, Store, CustomerGroup, Unit, InstitutionalClient, Invoice, PendingControlledSubstancePickup, CompoundingFormula, CompoundedProductLog, MtmCase, ClinicalIntervention, CommunicationWorkflow, ControlledSubstanceLogEntry } from '../types';
import { DEFAULT_NAV_CONFIG } from '../config/navConfig';

export const MOCK_USERS: User[] = [
    {
        id: 'user-1',
        name: 'Admin ',
        email: 'mdhazratalikabir@gmail.com',
        password: '1977',
        role: 'admin',
        isActive: true,
        customFields: {}
    },
    {
        id: 'user-2',
        name: 'Cashier ',
        email: 'cashier@test.com',
        password: '12',
        role: 'cashier',
        isActive: true,
        customFields: {}
    },
    {
        id: 'user-3',
        name: 'Pharmacist',
        email: 'pharmacist@test.com',
        password: 'password',
        role: 'pharmacist',
        isActive: true,
        customFields: {}
    },
    {
        id: 'user-4',
        name: 'Developer',
        email: 'umor',
        password: 'what',
        role: 'developer',
        isActive: true,
        customFields: {},
        avatarUrl: ''
    }
];

export const MOCK_PRODUCTS: Product[] = [];


export const MOCK_SALES: Sale[] = [];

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

export const MOCK_CUSTOMERS: Customer[] = [];

export const MOCK_STORES: Store[] = [
    { id: 'store-1', name: 'Main Branch', customFields: {} },
    { id: 'store-2', name: 'Downtown Branch', customFields: {} }
];

export const MOCK_CATEGORIES: Category[] = [];

export const MOCK_MANUFACTURERS: Manufacturer[] = [
    { id: 'man-1', name: 'Johnson & Johnson', customFields: {} },
    { id: 'man-2', name: 'Pfizer', customFields: {} },
    { id: 'man-3', name: 'Purdue Pharma', customFields: {} }
];

export const MOCK_UNITS: Unit[] = [
    { id: 'unit-1', name: 'pcs', customFields: {} },
    { id: 'unit-2', name: 'bottle', customFields: {} }
];

export const MOCK_CUSTOMER_GROUPS: CustomerGroup[] = [
    { id: 'cg-1', name: 'General', customFields: {} },
    { id: 'cg-2', name: 'Wholesale', customFields: {} }
];

// System Settings & Currency
export const DEFAULT_MONEY_SYMBOL = 'BDT'; // Bangladeshi Taka
export const DEFAULT_CURRENCY_CODE = 'BDT';
export const DEFAULT_LANGUAGE = 'en';

// Default Pharmacy Information
export const DEFAULT_PHARMACY_INFO = {
    pharmacyName: 'RABEYA PHARMA',
    address: 'Dhaka, Bangladesh',
    phone: '+880 123-456-7890',
    email: 'mdhazratalikabir@gmail.com',
    licenseNumber: 'PHARM-2025-001',
    taxNumber: 'TAX-BD-001'
};

// Regional Settings for Bangladesh Healthcare
export const REGIONAL_SETTINGS = {
    timeZone: 'Asia/Dhaka',
    dateFormat: 'DD/MM/YYYY',
    temperatureUnit: 'Celsius',
    weightUnit: 'KG',
    preferredLanguage: 'en',
    healthcareCompliance: 'Bangladesh Pharmacy Council',
    regulatoryBody: 'DGDA (Directorate General of Drug Administration)'
};

// 🚨 FORCE BANGLADESH/BANGLADESHI TAKA DEFAULTS FOR EVERY USER 🚨
export const initializeDefaultSystem = () => {

    // 🎯 FORCE BANGLADESH LOCATION & TAKA CURRENCY AS ABSOLUTE DEFAULTS

    // Set Bangladesh pharmacy information in localStorage
    localStorage.setItem('pharmacy-info', JSON.stringify(DEFAULT_PHARMACY_INFO));

    // FORCE Taka (BDT) as default currency for every user
    localStorage.setItem('currency-symbol', DEFAULT_MONEY_SYMBOL); // "BDT"
    localStorage.setItem('currency-code', DEFAULT_CURRENCY_CODE);   // "BDT"
    localStorage.setItem('currency-position', 'before');            // Taka before number

    // FORCE Bangladesh language
    localStorage.setItem('language', DEFAULT_LANGUAGE);
    localStorage.setItem('locale', 'en_BD');                        // Bangladesh English

    // FORCE Bangladesh regional and location settings
    localStorage.setItem('regional-settings', JSON.stringify(REGIONAL_SETTINGS));
    localStorage.setItem('timezone', REGIONAL_SETTINGS.timeZone);   // "Asia/Dhaka"
    localStorage.setItem('location', 'Bangladesh');
    localStorage.setItem('country-code', 'BD');
    localStorage.setItem('country-name', 'Bangladesh');

    // FORCE Bangladesh tax rate (VAT)
    localStorage.setItem('default-tax-rate', '5');                   // 5% VAT in Bangladesh
    localStorage.setItem('tax-name', 'VAT');                         // VAT for Bangladesh
    localStorage.setItem('tax-inclusive', 'false');                  // Tax not included by default

    // FORCE Bangladesh healthcare compliance settings
    localStorage.setItem('healthcare-compliance', REGIONAL_SETTINGS.healthcareCompliance); // "Bangladesh Pharmacy Council"
    localStorage.setItem('regulatory-body', REGIONAL_SETTINGS.regulatoryBody); // "DGDA"
    localStorage.setItem('prescription-requirements', 'strict');    // Bangladesh prescription rules

    // FORCE Bangladesh pharmacy branding
    localStorage.setItem('pharmacy-branding', JSON.stringify({
        primaryColor: '#006A4E',   // Bangladesh green
        secondaryColor: '#E21414', // Bangladesh red
        accentColor: '#F49CAC',    // Bangladesh accent
        logoText: DEFAULT_PHARMACY_INFO.pharmacyName,
        footerText: `Licensed by DGDA - Bangladesh Pharmacy Council`
    }));

    // Set professional Bangladesh print settings
    const defaultPrintSettings = {
        header: DEFAULT_PHARMACY_INFO.pharmacyName,
        subheader: DEFAULT_PHARMACY_INFO.address,
        phone: DEFAULT_PHARMACY_INFO.phone,
        email: DEFAULT_PHARMACY_INFO.email,
        footer: `License: ${DEFAULT_PHARMACY_INFO.licenseNumber} | DGDA Registered | ${DEFAULT_PHARMACY_INFO.address}`,
        receiptWidth: '80mm',
        temperatureUnit: 'Celsius',      // Bangladesh uses Celsius
        weightUnit: 'KG',               // Metric system
        dateFormat: 'DD/MM/YYYY',       // Bangladesh date format
        currency: DEFAULT_MONEY_SYMBOL, // BDT symbol
        includeTaxes: true,
        includeBarcode: true,
        logo: 'BANGLADESH_GREEN_GREEN',
        countryCode: '🫡🇧🇩'           // Bangladesh flag emoji
    };
    localStorage.setItem('print-settings', JSON.stringify(defaultPrintSettings));

    // Force Bangladesh business settings
    localStorage.setItem('business-settings', JSON.stringify({
        country: 'Bangladesh',
        currency: 'BDT',
        timezone: 'Asia/Dhaka',
        measurement_system: 'metric',
        language: 'English',
        healthcare_system: 'Bangladesh_DGDA',
        tax_system: 'VAT_5_percent',
        compliance_standard: 'Bangladesh_Pharmacy_Council'
    }));

    console.log('🎌 System FORCE-INITIALIZED with BANGLADESH DEFAULTS:');
    console.log('🏳️‍🟢 Currency: BDT (Bangladeshi Taka)');
    console.log('📍 Location: Bangladesh, Dhaka');
    console.log('🏥 Healthcare: DGDA Compliance');
    console.log('⚡ Tax: 5% VAT');
    console.log('🫡 Organization: Bangladesh Pharmacy Standards');
};

// 🚨 FORCE SYSTEM TO USE USER'S ACTUAL DATA AS DEFAULTS
export const FORCE_USER_DATA_AS_DEFAULT = JSON.parse(`{
  "isLoading": false,
  "products": [],
  "customers": [
    {
      "id": "cust-walkin",
      "name": "Walk-in Customer",
      "phone": "N/A",
      "email": "",
      "address": "",
      "businessName": "",
      "taxNumber": "",
      "groupId": "cg-1",
      "payTerm": "On Receipt",
      "joinDate": "2023-01-01T10:00:00Z",
      "openingBalance": 0,
      "creditLimit": 0,
      "customId": "C-WALKIN",
      "customFields": {},
      "loyaltyPoints": 0
    }
  ],
  "sales": [
    {
      "id": "sale-1",
      "invoiceId": "INV-001",
      "date": "2024-07-20T14:30:00Z",
      "storeId": "store-1",
      "customerId": "cust-1",
      "customerName": "John Doe",
      "products": [
        {
          "medicineId": "prod-1",
          "medicineName": "Tylenol Extra Strength",
          "variationId": "var-1",
          "variationName": "50 Caplets",
          "quantity": 1,
          "unitPrice": 10.99,
          "unitCost": 6.5
        }
      ],
      "subtotal": 10.99,
      "amount": 11.54,
      "taxAmount": 0.55,
      "totalPaid": 12,
      "paymentMethod": "Cash",
      "paymentStatus": "Paid",
      "status": "Completed",
      "shippingStatus": "Delivered",
      "soldBy": "Admin User",
      "customFields": {}
    },
    {
      "id": "sale-2",
      "invoiceId": "INV-002",
      "date": "2024-07-21T10:00:00Z",
      "storeId": "store-1",
      "customerId": "cust-2",
      "customerName": "Jane Smith",
      "products": [
        {
          "medicineId": "prod-1",
          "medicineName": "Tylenol Extra Strength",
          "variationId": "var-1",
          "variationName": "50 Caplets",
          "quantity": 2,
          "unitPrice": 10.99,
          "unitCost": 6.5
        },
        {
          "medicineId": "prod-2",
          "medicineName": "Zyrtec 24 Hour",
          "variationId": "var-2",
          "variationName": "30 Tablets",
          "quantity": 1,
          "unitPrice": 19.99,
          "unitCost": 12
        }
      ],
      "subtotal": 41.97,
      "amount": 44.07,
      "taxAmount": 2.1,
      "totalPaid": 45,
      "paymentMethod": "Card",
      "paymentStatus": "Paid",
      "status": "Completed",
      "shippingStatus": "Delivered",
      "soldBy": "Cashier User",
      "customFields": {}
    },
    {
      "id": "sale-3",
      "invoiceId": "INV-003",
      "date": "2025-12-15T06:24:08.523Z",
      "storeId": "store-1",
      "customerId": "cust-1",
      "customerName": "John Doe",
      "products": [
        {
          "medicineId": "prod-3",
          "medicineName": "OxyContin",
          "variationId": "var-3",
          "variationName": "100 Tablets",
          "quantity": 1,
          "unitPrice": 350,
          "unitCost": 200
        }
      ],
      "subtotal": 350,
      "amount": 367.5,
      "taxAmount": 17.5,
      "totalPaid": 367.5,
      "paymentMethod": "Card",
      "paymentStatus": "Paid",
      "status": "Completed",
      "shippingStatus": "Delivered",
      "soldBy": "Pharmacist User",
      "customFields": {}
    }
  ],
  "users": [
    {
      "id": "user-1",
      "name": "Admin ",
      "email": "mdhazratalikabir@gmail.com",
      "password": "1977",
      "role": "admin",
      "isActive": true,
      "customFields": {}
    },
    {
      "id": "user-2",
      "name": "Cashier ",
      "email": "cashier@test.com",
      "password": "12",
      "role": "cashier",
      "isActive": true,
      "customFields": {}
    },
    {
      "id": "user-3",
      "name": "Pharmacist",
      "email": "pharmacist@test.com",
      "password": "password",
      "role": "pharmacist",
      "isActive": true,
      "customFields": {}
    },
    {
      "id": "user-4",
      "name": "Developer",
      "email": "umor",
      "password": "what",
      "role": "developer",
      "isActive": true,
      "customFields": {},
      "avatarUrl": ""
    }
  ],
  "suppliers": [],
  "purchases": [],
  "expenses": [],
  "discounts": [],
  "subscriptions": [],
  "reminders": [],
  "categories": [],
  "manufacturers": [
    {
      "id": "man-1",
      "name": "Johnson & Johnson"
    },
    {
      "id": "man-2",
      "name": "Pfizer"
    },
    {
      "id": "man-3",
      "name": "Purdue Pharma"
    }
  ],
  "units": [
    {
      "id": "unit-1",
      "name": "pcs"
    },
    {
      "id": "unit-2",
      "name": "bottle"
    }
  ],
  "stores": [
    {
      "id": "store-1",
      "name": "Main Branch"
    },
    {
      "id": "store-2",
      "name": "Downtown Branch"
    }
  ],
  "stockEntries": [],
  "stockAdjustments": [],
  "stockTransfers": [],
  "customerGroups": [
    {
      "id": "cg-1",
      "name": "General"
    },
    {
      "id": "cg-2",
      "name": "Wholesale"
    }
  ],
  "customerPayments": [],
  "supplierPayments": [],
  "saleReturns": [],
  "purchaseReturns": [],
  "expenseCategories": [],
  "auditLogs": [
    {
      "id": "log-1765752204656-no11",
      "timestamp": "2025-12-14T22:43:24.656Z",
      "userId": "user-1",
      "userName": "Admin ",
      "action": "delete customer",
      "details": "Deleted customer: John Doe"
    },
    {
      "id": "log-1765752200357-1a70",
      "timestamp": "2025-12-14T22:43:20.357Z",
      "userId": "user-1",
      "userName": "Admin ",
      "action": "delete customer",
      "details": "Deleted customer: Jane Smith"
    },
    {
      "id": "log-1765751656547-dvey",
      "timestamp": "2025-12-14T22:34:16.547Z",
      "userId": "user-1",
      "userName": "Admin ",
      "action": "delete product",
      "details": "Deleted product: Zyrtec 24 Hour"
    },
    {
      "id": "log-1765751651246-mwnk",
      "timestamp": "2025-12-14T22:34:11.246Z",
      "userId": "user-1",
      "userName": "Admin ",
      "action": "delete product",
      "details": "Deleted product: Tylenol Extra Strength"
    },
    {
      "id": "log-1765751648435-4pp1",
      "timestamp": "2025-12-14T22:34:08.435Z",
      "userId": "user-1",
      "userName": "Admin ",
      "action": "delete product",
      "details": "Deleted product: OxyContin"
    },
    {
      "id": "log-1765751553672-88lq",
      "timestamp": "2025-12-14T22:32:33.672Z",
      "userId": "user-4",
      "userName": "Developer",
      "action": "update user",
      "details": "Updated user: Developer"
    },
    {
      "id": "log-1765751320910-9sfp",
      "timestamp": "2025-12-14T22:28:40.910Z",
      "userId": "user-4",
      "userName": "Developer",
      "action": "update user",
      "details": "Updated user: Admin "
    },
    {
      "id": "log-1765751285240-zewu",
      "timestamp": "2025-12-14T22:28:05.240Z",
      "userId": "user-4",
      "userName": "Developer",
      "action": "update user",
      "details": "Updated user: Admin "
    },
    {
      "id": "log-1765751271720-t7ue",
      "timestamp": "2025-12-14T22:27:51.720Z",
      "userId": "user-4",
      "userName": "Developer",
      "action": "update user",
      "details": "Updated user: Pharmacist"
    },
    {
      "id": "log-1765751264425-14tg",
      "timestamp": "2025-12-14T22:27:44.425Z",
      "userId": "user-4",
      "userName": "Developer",
      "action": "update user",
      "details": "Updated user: Cashier "
    },
    {
      "id": "log-1765751244319-5vw9",
      "timestamp": "2025-12-14T22:27:24.319Z",
      "userId": "user-4",
      "userName": "Developer User",
      "action": "update user",
      "details": "Updated user: Developer"
    },
    {
      "id": "log-1765751231494-vdy1",
      "timestamp": "2025-12-14T22:27:11.494Z",
      "userId": "user-4",
      "userName": "Developer User",
      "action": "update user",
      "details": "Updated user: Developer User"
    }
  ],
  "licenses": [],
  "prescriptions": [],
  "permissions": {},
  "customFieldDefinitions": [],
  "attendanceRecords": [],
  "shifts": [],
  "appointments": [],
  "institutionalClients": [
    {
      "id": "ic-1",
      "name": "Golden Years Nursing Home",
      "contactPerson": "Sarah Connor",
      "contactEmail": "sconnor@goldenyears.com",
      "phone": "555-2001",
      "billingAddress": "101 Future Rd, Cyber City",
      "paymentTerms": "Net 30",
      "customFields": {}
    },
    {
      "id": "ic-2",
      "name": "Downtown Urgent Care",
      "contactPerson": "Dr. John Carter",
      "contactEmail": "jcarter@downtownuc.com",
      "phone": "555-2002",
      "billingAddress": "202 Medical Plaza, Metroville",
      "paymentTerms": "Due on receipt",
      "customFields": {}
    }
  ],
  "invoices": [
    {
      "id": "inv-b2b-001",
      "invoiceNumber": "INV-2024-001",
      "clientId": "ic-1",
      "clientName": "Golden Years Nursing Home",
      "invoiceDate": "2024-07-01",
      "dueDate": "2024-07-31",
      "lineItems": [
        {
          "description": "Bulk medication supply - July",
          "quantity": 1,
          "unitPrice": 4500,
          "total": 4500
        }
      ],
      "subtotal": 4500,
      "tax": 225,
      "total": 4725,
      "amountPaid": 0,
      "status": "Sent",
      "customFields": {}
    },
    {
      "id": "inv-b2b-002",
      "invoiceNumber": "INV-2024-002",
      "clientId": "ic-2",
      "clientName": "Downtown Urgent Care",
      "invoiceDate": "2024-06-15",
      "dueDate": "2024-06-15",
      "lineItems": [
        {
          "description": "Restock surgical masks",
          "quantity": 500,
          "unitPrice": 0.5,
          "total": 250
        },
        {
          "description": "Antibiotic course supply",
          "quantity": 20,
          "unitPrice": 15,
          "total": 300
        }
      ],
      "subtotal": 550,
      "tax": 27.5,
      "total": 577.5,
      "amountPaid": 577.5,
      "status": "Paid",
      "customFields": {}
    },
    {
      "id": "inv-b2b-003",
      "invoiceNumber": "INV-2024-003",
      "clientId": "ic-1",
      "clientName": "Golden Years Nursing Home",
      "invoiceDate": "2024-06-01",
      "dueDate": "2024-07-01",
      "lineItems": [
        {
          "description": "Bulk medication supply - June",
          "quantity": 1,
          "unitPrice": 4200,
          "total": 4200
        }
      ],
      "subtotal": 4200,
      "tax": 210,
      "total": 4410,
      "amountPaid": 0,
      "status": "Overdue",
      "customFields": {}
    }
  ],
  "pendingPickups": [
    {
      "id": "pickup-1",
      "saleId": "sale-3",
      "saleInvoiceId": "INV-003",
      "patientName": "John Doe",
      "productId": "prod-3",
      "productName": "OxyContin",
      "variationId": "var-3",
      "variationName": "100 Tablets",
      "quantity": 1
    }
  ],
  "controlledSubstanceLog": [
    {
      "id": "csl-1",
      "timestamp": "2025-12-15T04:24:08.523Z",
      "productId": "prod-3",
      "productName": "OxyContin",
      "variationId": "var-3",
      "variationName": "100 Tablets",
      "transactionType": "Sale",
      "quantityChange": -1,
      "stockBefore": 11,
      "stockAfter": 10,
      "referenceId": "INV-003",
      "userId": "user-3",
      "userName": "Pharmacist User",
      "storeId": "store-1"
    },
    {
      "id": "csl-2",
      "timestamp": "2025-12-14T06:24:08.523Z",
      "productId": "prod-3",
      "productName": "OxyContin",
      "variationId": "var-3",
      "variationName": "100 Tablets",
      "transactionType": "Adjustment (subtraction)",
      "quantityChange": -1,
      "stockBefore": 12,
      "stockAfter": 11,
      "referenceId": "Damaged during count",
      "userId": "user-1",
      "userName": "Admin User",
      "storeId": "store-1"
    },
    {
      "id": "csl-3",
      "timestamp": "2025-12-10T06:24:08.523Z",
      "productId": "prod-3",
      "productName": "OxyContin",
      "variationId": "var-3",
      "variationName": "100 Tablets",
      "transactionType": "Purchase",
      "quantityChange": 10,
      "stockBefore": 2,
      "stockAfter": 12,
      "referenceId": "PUR-CS-001",
      "userId": "user-1",
      "userName": "Admin User",
      "storeId": "store-1"
    }
  ],
  "compoundingFormulas": [
    {
      "id": "cf-1",
      "name": "Magic Mouthwash",
      "instructions": "Mix all ingredients thoroughly. Swish and spit.",
      "ingredients": [
        {
          "name": "Lidocaine 2%",
          "quantity": 30,
          "unit": "mL"
        },
        {
          "name": "Diphenhydramine 12.5mg/5mL",
          "quantity": 60,
          "unit": "mL"
        },
        {
          "name": "Nystatin Suspension",
          "quantity": 60,
          "unit": "mL"
        },
        {
          "name": "Maalox",
          "quantity": 0,
          "unit": "qs"
        }
      ],
      "customFields": {}
    },
    {
      "id": "cf-2",
      "name": "Topical Pain Cream",
      "instructions": "Levigate powders, then incorporate into cream base.",
      "ingredients": [
        {
          "name": "Ketoprofen Powder",
          "quantity": 10,
          "unit": "g"
        },
        {
          "name": "Lidocaine HCl Powder",
          "quantity": 5,
          "unit": "g"
        },
        {
          "name": "VersaBase Cream",
          "quantity": 85,
          "unit": "g"
        }
      ],
      "customFields": {}
    }
  ],
  "compoundedProductLogs": [
    {
      "id": "cpl-1",
      "date": "2025-12-15T06:24:08.523Z",
      "formulaId": "cf-1",
      "formulaName": "Magic Mouthwash",
      "ingredientsUsed": [
        {
          "name": "Lidocaine 2%",
          "lotNumber": "LIDO2-A123"
        },
        {
          "name": "Nystatin",
          "lotNumber": "NYS-B456"
        }
      ],
      "beyondUseDate": "2026-01-14T06:24:08.523Z",
      "preparedBy": "Pharmacist User",
      "verifiedBy": "Admin User",
      "customFields": {}
    }
  ],
  "mtmCases": [
    {
      "id": "mtm-1",
      "customerId": "cust-2",
      "customerName": "Jane Smith",
      "status": "Needs CMR",
      "nextReviewDate": "2025-12-22T06:24:08.523Z",
      "customFields": {}
    },
    {
      "id": "mtm-2",
      "customerId": "cust-1",
      "customerName": "John Doe",
      "status": "Follow-up Required",
      "nextReviewDate": "2025-12-29T06:24:08.523Z",
      "lastInterventionDate": "2025-12-12T06:24:08.523Z",
      "customFields": {}
    }
  ],
  "clinicalInterventions": [
    {
      "id": "ci-1",
      "date": "2025-12-12T06:24:08.523Z",
      "customerId": "cust-1",
      "customerName": "John Doe",
      "problem": "Potential drug interaction between new prescription and OTC.",
      "actionTaken": "Contacted prescriber to recommend alternative.",
      "outcome": "Prescriber changed medication. Patient notified.",
      "pharmacistId": "user-3",
      "pharmacistName": "Pharmacist User",
      "customFields": {}
    }
  ],
  "communicationWorkflows": [
    {
      "id": "cw-1",
      "name": "refill_reminders",
      "description": "refill_reminders_desc",
      "isActive": true,
      "customFields": {}
    },
    {
      "id": "cw-2",
      "name": "prescription_ready_alerts",
      "description": "prescription_ready_alerts_desc",
      "isActive": true,
      "customFields": {}
    },
    {
      "id": "cw-3",
      "name": "happy_birthday_messages",
      "description": "happy_birthday_messages_desc",
      "isActive": false,
      "customFields": {}
    },
    {
      "id": "cw-4",
      "name": "welcome_messages",
      "description": "welcome_messages_desc",
      "isActive": true,
      "customFields": {}
    }
  ],
  "navConfig": [
    {
      "id": "g1",
      "title": "ai_tools",
      "icon": "ai_tools",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "ai_assistant",
        "ai_inventory_optimization",
        "ai_customer_segmentation",
        "ai_basket_analysis"
      ],
      "children": [
        {
          "id": "c1-1",
          "page": "ai_assistant",
          "label": "ai_assistant",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c1-2",
          "page": "ai_inventory_optimization",
          "label": "ai_inventory_optimization",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c1-3",
          "page": "ai_customer_segmentation",
          "label": "ai_customer_segmentation",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c1-4",
          "page": "ai_basket_analysis",
          "label": "ai_basket_analysis",
          "isVisible": true,
          "adminOnly": true
        }
      ]
    },
    {
      "id": "g2",
      "title": "billing",
      "icon": "billing",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "billing_institutional"
      ],
      "children": [
        {
          "id": "c2-1",
          "page": "billing_institutional",
          "label": "institutional_billing",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g3",
      "title": "sales",
      "icon": "sales",
      "isVisible": true,
      "pages": [
        "sales_all",
        "customers_due_adjust",
        "sales_returns",
        "sales_subscriptions",
        "sales_discounts"
      ],
      "children": [
        {
          "id": "c3-1",
          "page": "sales_all",
          "label": "all_sales",
          "isVisible": true
        },
        {
          "id": "c3-2",
          "page": "customers_due_adjust",
          "label": "customers_due_adjust",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c3-3",
          "page": "sales_returns",
          "label": "returns",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c3-4",
          "page": "sales_subscriptions",
          "label": "subscriptions",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c3-5",
          "page": "sales_discounts",
          "label": "discounts",
          "isVisible": true,
          "adminOnly": true
        }
      ]
    },
    {
      "id": "g4",
      "title": "products",
      "icon": "products",
      "isVisible": true,
      "pages": [
        "medicines_all",
        "medicines_add_new",
        "medicines_categories",
        "medicines_manufacturers",
        "medicines_units",
        "medicines_update_price"
      ],
      "children": [
        {
          "id": "c4-1",
          "page": "medicines_all",
          "label": "all_medicines",
          "isVisible": true
        },
        {
          "id": "c4-2",
          "page": "medicines_add_new",
          "label": "add_new_medicine",
          "isVisible": true
        },
        {
          "id": "c4-3",
          "page": "medicines_categories",
          "label": "categories",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c4-4",
          "page": "medicines_manufacturers",
          "label": "brands",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c4-5",
          "page": "medicines_units",
          "label": "units",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c4-6",
          "page": "medicines_update_price",
          "label": "update_price",
          "isVisible": true,
          "adminOnly": true
        }
      ]
    },
    {
      "id": "g5",
      "title": "inventory",
      "icon": "inventory",
      "isVisible": true,
      "pages": [
        "inventory_on_hand",
        "inventory_add_stock",
        "inventory_adjustments",
        "inventory_transfers",
        "inventory_expiry",
        "inventory_locations",
        "inventory_controlled_substances"
      ],
      "children": [
        {
          "id": "c5-1",
          "page": "inventory_on_hand",
          "label": "stock_on_hand",
          "isVisible": true
        },
        {
          "id": "c5-2",
          "page": "inventory_add_stock",
          "label": "add_stock",
          "isVisible": true
        },
        {
          "id": "c5-3",
          "page": "inventory_adjustments",
          "label": "adjustments",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c5-4",
          "page": "inventory_transfers",
          "label": "transfers",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c5-5",
          "page": "inventory_expiry",
          "label": "expiry_report",
          "isVisible": true
        },
        {
          "id": "c5-6",
          "page": "inventory_locations",
          "label": "locations",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c5-7",
          "page": "inventory_controlled_substances",
          "label": "controlled_substances",
          "isVisible": true,
          "adminOnly": true
        }
      ]
    },
    {
      "id": "g6",
      "title": "customers",
      "icon": "customers",
      "isVisible": true,
      "pages": [
        "customers_all",
        "customers_add_new",
        "customers_groups",
        "customers_ledger",
        "customers_prescriptions",
        "customers_reminders",
        "customers_appointments",
        "customers_communications"
      ],
      "children": [
        {
          "id": "c6-1",
          "page": "customers_all",
          "label": "all_customers",
          "isVisible": true
        },
        {
          "id": "c6-2",
          "page": "customers_add_new",
          "label": "add_new",
          "isVisible": true
        },
        {
          "id": "c6-3",
          "page": "customers_groups",
          "label": "groups",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c6-4",
          "page": "customers_ledger",
          "label": "ledger",
          "isVisible": true
        },
        {
          "id": "c6-5",
          "page": "customers_prescriptions",
          "label": "prescriptions",
          "isVisible": true
        },
        {
          "id": "c6-6",
          "page": "customers_reminders",
          "label": "reminders",
          "isVisible": true,
          "adminOnly": true
        },
        {
          "id": "c6-7",
          "page": "customers_appointments",
          "label": "appointments",
          "isVisible": true
        },
        {
          "id": "c6-8",
          "page": "customers_communications",
          "label": "automated_communications",
          "isVisible": true,
          "adminOnly": true
        }
      ]
    },
    {
      "id": "g7",
      "title": "suppliers",
      "icon": "suppliers",
      "isVisible": true,
      "pages": [
        "suppliers_manage",
        "supplier_add",
        "supplier_payments",
        "supplier_due_list",
        "supplier_ledger"
      ],
      "adminOnly": true,
      "children": [
        {
          "id": "c7-1",
          "page": "suppliers_manage",
          "label": "manage_suppliers",
          "isVisible": true
        },
        {
          "id": "c7-2",
          "page": "supplier_add",
          "label": "add_new",
          "isVisible": true
        },
        {
          "id": "c7-3",
          "page": "supplier_payments",
          "label": "supplier_payments",
          "isVisible": true
        },
        {
          "id": "c7-4",
          "page": "supplier_due_list",
          "label": "supplier_due_list",
          "isVisible": true
        },
        {
          "id": "c7-5",
          "page": "supplier_ledger",
          "label": "supplier_ledger",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g8",
      "title": "purchases",
      "icon": "purchases",
      "isVisible": true,
      "pages": [
        "purchases_new",
        "purchases_all",
        "purchase_returns"
      ],
      "adminOnly": true,
      "children": [
        {
          "id": "c8-1",
          "page": "purchases_new",
          "label": "new_purchase",
          "isVisible": true
        },
        {
          "id": "c8-2",
          "page": "purchases_all",
          "label": "all_purchases",
          "isVisible": true
        },
        {
          "id": "c8-3",
          "page": "purchase_returns",
          "label": "purchase_returns",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g9",
      "title": "expenses",
      "icon": "expenses",
      "isVisible": true,
      "pages": [
        "expenses_all",
        "expense_add",
        "expense_categories"
      ],
      "adminOnly": true,
      "children": [
        {
          "id": "c9-1",
          "page": "expenses_all",
          "label": "all_expenses",
          "isVisible": true
        },
        {
          "id": "c9-2",
          "page": "expense_add",
          "label": "Add New Expense",
          "isVisible": true
        },
        {
          "id": "c9-3",
          "page": "expense_categories",
          "label": "expense_categories",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g10",
      "title": "reports",
      "icon": "reports",
      "isVisible": true,
      "pages": [
        "reports_sales",
        "reports_profit_loss",
        "reports_purchase",
        "reports_stock",
        "reports_low_stock",
        "reports_top_selling",
        "reports_customer",
        "reports_supplier",
        "reports_expense",
        "reports_sales_by_user",
        "reports_payment",
        "reports_customer_due",
        "reports_tax",
        "reports_batch",
        "reports_medicine",
        "reports_register",
        "reports_custom_builder"
      ],
      "adminOnly": true,
      "children": [
        {
          "id": "c10-1",
          "page": "reports_sales",
          "label": "sales_report",
          "isVisible": true
        },
        {
          "id": "c10-2",
          "page": "reports_profit_loss",
          "label": "profit_loss_report",
          "isVisible": true
        },
        {
          "id": "c10-3",
          "page": "reports_purchase",
          "label": "purchase_report",
          "isVisible": true
        },
        {
          "id": "c10-4",
          "page": "reports_stock",
          "label": "stock_report",
          "isVisible": true
        },
        {
          "id": "c10-5",
          "page": "reports_low_stock",
          "label": "low_stock_report",
          "isVisible": true
        },
        {
          "id": "c10-6",
          "page": "reports_top_selling",
          "label": "top_selling_report",
          "isVisible": true
        },
        {
          "id": "c10-7",
          "page": "reports_customer",
          "label": "customer_report",
          "isVisible": true
        },
        {
          "id": "c10-8",
          "page": "reports_supplier",
          "label": "supplier_report",
          "isVisible": true
        },
        {
          "id": "c10-9",
          "page": "reports_expense",
          "label": "expense_report",
          "isVisible": true
        },
        {
          "id": "c10-10",
          "page": "reports_sales_by_user",
          "label": "sales_by_user_report",
          "isVisible": true
        },
        {
          "id": "c10-11",
          "page": "reports_payment",
          "label": "payment_report",
          "isVisible": true
        },
        {
          "id": "c10-12",
          "page": "reports_customer_due",
          "label": "customer_due_report",
          "isVisible": true
        },
        {
          "id": "c10-13",
          "page": "reports_tax",
          "label": "reports_tax",
          "isVisible": true
        },
        {
          "id": "c10-14",
          "page": "reports_batch",
          "label": "reports_batch",
          "isVisible": true
        },
        {
          "id": "c10-15",
          "page": "reports_medicine",
          "label": "reports_medicine",
          "isVisible": true
        },
        {
          "id": "c10-16",
          "page": "reports_register",
          "label": "reports_register",
          "isVisible": true
        },
        {
          "id": "c10-17",
          "page": "reports_custom_builder",
          "label": "custom_report_builder",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g11",
      "title": "human_resources",
      "icon": "hr",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "hr_staff",
        "hr_attendance",
        "hr_shifts"
      ],
      "children": [
        {
          "id": "c11-1",
          "page": "hr_staff",
          "label": "staff",
          "isVisible": true
        },
        {
          "id": "c11-2",
          "page": "hr_attendance",
          "label": "attendance",
          "isVisible": true
        },
        {
          "id": "c11-3",
          "page": "hr_shifts",
          "label": "shifts",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g12",
      "title": "clinical_services",
      "icon": "clinical",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "clinical_compounding",
        "clinical_mtm"
      ],
      "children": [
        {
          "id": "c12-1",
          "page": "clinical_compounding",
          "label": "drug_compounding",
          "isVisible": true
        },
        {
          "id": "c12-2",
          "page": "clinical_mtm",
          "label": "medication_therapy_management",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g13",
      "title": "compliance",
      "icon": "compliance",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "compliance_controlled_substances_advanced",
        "reports_activity_log"
      ],
      "children": [
        {
          "id": "c13-1",
          "page": "compliance_controlled_substances_advanced",
          "label": "advanced_controlled_substances",
          "isVisible": true
        },
        {
          "id": "c13-2",
          "page": "reports_activity_log",
          "label": "full_audit_trails",
          "isVisible": true
        }
      ]
    },
    {
      "id": "g14",
      "title": "help_legal",
      "icon": "help",
      "isVisible": true,
      "adminOnly": true,
      "pages": [
        "help_user_manual",
        "help_dev_docs",
        "help_privacy_policy",
        "help_terms",
        "help_eula"
      ],
      "children": [
        {
          "id": "c14-1",
          "page": "help_user_manual",
          "label": "user_manual",
          "isVisible": true
        },
        {
          "id": "c14-2",
          "page": "help_dev_docs",
          "label": "dev_docs",
          "isVisible": true
        },
        {
          "id": "c14-3",
          "page": "help_privacy_policy",
          "label": "privacy_policy",
          "isVisible": true
        },
        {
          "id": "c14-4",
          "page": "help_terms",
          "label": "terms_of_service",
          "isVisible": true
        },
        {
          "id": "c14-5",
          "page": "help_eula",
          "label": "eula",
          "isVisible": true
        }
      ]
    }
  ],
  "trashedProducts": [
    {
      "id": "prod-2",
      "name": "Zyrtec 24 Hour",
      "brand": "Pfizer",
      "category": "Allergy & Sinus",
      "genericName": "Cetirizine HCl",
      "strength": "10mg",
      "dosageForm": "Tablets",
      "medicineType": "OTC",
      "shelfLocation": "A2",
      "isTaxable": true,
      "customFields": {},
      "variations": [
        {
          "id": "var-2",
          "name": "30 Tablets",
          "sku": "ZYR10-30",
          "mrp": 19.99,
          "costPrice": 12,
          "reorderPoint": 5,
          "customFields": {},
          "batches": [
            {
              "id": "b-2",
              "expiryDate": "2026-06-30",
              "costPrice": 12,
              "stockByStore": {
                "store-1": 8,
                "store-2": 12
              }
            }
          ]
        }
      ],
      "deletedAt": "2025-12-14T22:34:16.546Z"
    },
    {
      "id": "prod-1",
      "name": "Tylenol Extra Strength",
      "brand": "Johnson & Johnson",
      "category": "Pain Relief",
      "genericName": "Acetaminophen",
      "strength": "500mg",
      "dosageForm": "Caplets",
      "medicineType": "OTC",
      "shelfLocation": "A1",
      "isTaxable": true,
      "customFields": {},
      "variations": [
        {
          "id": "var-1",
          "name": "50 Caplets",
          "sku": "TYL500-50",
          "mrp": 10.99,
          "costPrice": 6.5,
          "reorderPoint": 10,
          "customFields": {},
          "batches": [
            {
              "id": "b-1",
              "expiryDate": "2025-12-31",
              "costPrice": 6.5,
              "stockByStore": {
                "store-1": 25,
                "store-2": 15
              }
            }
          ]
        }
      ],
      "deletedAt": "2025-12-14T22:34:11.246Z"
    },
    {
      "id": "prod-3",
      "name": "OxyContin",
      "brand": "Purdue Pharma",
      "category": "Controlled Substance",
      "genericName": "Oxycodone",
      "strength": "40mg",
      "dosageForm": "Tablets",
      "medicineType": "Prescription",
      "shelfLocation": "C1-LOCKED",
      "isTaxable": true,
      "isControlled": true,
      "customFields": {},
      "variations": [
        {
          "id": "var-3",
          "name": "100 Tablets",
          "sku": "OXY40-100",
          "mrp": 350,
          "costPrice": 200,
          "reorderPoint": 5,
          "customFields": {},
          "batches": [
            {
              "id": "b-3",
              "expiryDate": "2025-08-31",
              "costPrice": 200,
              "stockByStore": {
                "store-1": 10,
                "store-2": 4
              }
            }
          ]
        }
      ],
      "deletedAt": "2025-12-14T22:34:08.433Z"
    }
  ],
  "trashedCustomers": [
    {
      "id": "cust-1",
      "name": "John Doe",
      "phone": "555-1234",
      "email": "john@example.com",
      "address": "123 Main St",
      "businessName": "",
      "taxNumber": "",
      "groupId": "cg-1",
      "payTerm": "On Receipt",
      "joinDate": "2023-01-15T10:00:00Z",
      "openingBalance": 0,
      "creditLimit": 500,
      "customId": "C001",
      "customFields": {},
      "loyaltyPoints": 250,
      "deletedAt": "2025-12-14T22:43:24.655Z"
    },
    {
      "id": "cust-2",
      "name": "Jane Smith",
      "phone": "555-5678",
      "email": "jane@example.com",
      "address": "456 Oak Ave",
      "businessName": "",
      "taxNumber": "",
      "groupId": "cg-2",
      "payTerm": "Net 30",
      "joinDate": "2023-02-20T11:00:00Z",
      "openingBalance": 100,
      "creditLimit": 2000,
      "customId": "C002",
      "customFields": {},
      "loyaltyPoints": 1200,
      "deletedAt": "2025-12-14T22:43:20.356Z"
    }
  ],
  "trashedSales": [],
  "trashedSuppliers": [],
  "trashedExpenses": [],
  "trashedUsers": [],
  "activeStore": {
    "id": "store-1",
    "name": "Main Branch"
  },
  "cart": [],
  "lastSale": {
    "id": "sale-3",
    "invoiceId": "INV-003",
    "date": "2025-12-14T22:26:19.221Z",
    "storeId": "store-1",
    "customerId": "cust-1",
    "customerName": "John Doe",
    "products": [
      {
        "medicineId": "prod-3",
        "medicineName": "OxyContin",
        "variationId": "var-3",
        "variationName": "100 Tablets",
        "quantity": 1,
        "unitPrice": 350,
        "unitCost": 200
      }
    ],
    "subtotal": 350,
    "amount": 367.5,
    "taxAmount": 17.5,
    "totalPaid": 367.5,
    "paymentMethod": "Card",
    "paymentStatus": "Paid",
    "status": "Completed",
    "shippingStatus": "Delivered",
    "soldBy": "Pharmacist User",
    "customFields": {},
    "contactNumber": "N/A",
    "location": "Main Branch",
    "sellDue": 0,
    "totalItems": 1
  }
}`);

// Override all mock data with user's actual data
Object.assign(MOCK_USERS, FORCE_USER_DATA_AS_DEFAULT.users);
Object.assign(MOCK_CUSTOMERS, FORCE_USER_DATA_AS_DEFAULT.customers);
Object.assign(MOCK_SALES, FORCE_USER_DATA_AS_DEFAULT.sales);
Object.assign(MOCK_STORES, FORCE_USER_DATA_AS_DEFAULT.stores);
Object.assign(MOCK_MANUFACTURERS, FORCE_USER_DATA_AS_DEFAULT.manufacturers);
Object.assign(MOCK_UNITS, FORCE_USER_DATA_AS_DEFAULT.units);
Object.assign(MOCK_CUSTOMER_GROUPS, FORCE_USER_DATA_AS_DEFAULT.customerGroups);
Object.assign(MOCK_INSTITUTIONAL_CLIENTS, FORCE_USER_DATA_AS_DEFAULT.institutionalClients);

// Auto-initialize on module load
initializeDefaultSystem();

// Export complete default data bundle
export const COMPLETE_DEFAULT_DATA = {
    users: MOCK_USERS,
    customers: MOCK_CUSTOMERS,
    products: MOCK_PRODUCTS,
    sales: MOCK_SALES,
    suppliers: MOCK_SUPPLIERS,
    purchases: MOCK_PURCHASES,
    expenses: MOCK_EXPENSES,
    discounts: MOCK_DISCOUNTS,
    categories: MOCK_CATEGORIES,
    manufacturers: MOCK_MANUFACTURERS,
    units: MOCK_UNITS,
    stores: MOCK_STORES,
    customerGroups: MOCK_CUSTOMER_GROUPS,
    customerPayments: [],
    supplierPayments: [],
    saleReturns: [],
    purchaseReturns: [],
    expenseCategories: [],
    auditLogs: [],
    licenses: [],
    prescriptions: [],
    customFieldDefinitions: [],
    attendanceRecords: [],
    shifts: [],
    appointments: [],
    institutionalClients: MOCK_INSTITUTIONAL_CLIENTS,
    invoices: MOCK_INVOICES,
    pendingPickups: MOCK_PENDING_PICKUPS,
    controlledSubstanceLog: MOCK_CONTROLLED_SUBSTANCE_LOG,
    compoundingFormulas: MOCK_COMPOUNDING_FORMULAS,
    compoundedProductLogs: MOCK_COMPOUNDED_LOGS,
    mtmCases: MOCK_MTM_CASES,
    clinicalInterventions: MOCK_CLINICAL_INTERVENTIONS,
    communicationWorkflows: MOCK_COMMUNICATION_WORKFLOWS,
    navConfig: DEFAULT_NAV_CONFIG,
    // Settings
    pharmacyInfo: DEFAULT_PHARMACY_INFO,
    currencySymbol: DEFAULT_MONEY_SYMBOL,
    regionalSettings: REGIONAL_SETTINGS,
    isLoading: false,
    cart: [],
    activeStore: MOCK_STORES[0]
};
