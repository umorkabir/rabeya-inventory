
import { Type } from "@google/genai";

export type Page = 
  | 'dashboard'
  | 'sales_pos' | 'sales_all' | 'sales_returns' | 'sales_subscriptions' | 'sales_discounts' | 'print_receipt'
  | 'medicines_all' | 'medicines_add_new' | 'medicines_edit' | 'medicines_categories' | 'medicines_manufacturers' | 'medicines_units' | 'medicines_update_price'
  | 'inventory_on_hand' | 'inventory_add_stock' | 'inventory_adjustments' | 'inventory_transfers' | 'inventory_expiry' | 'inventory_locations' | 'inventory_controlled_substances'
  | 'customers_all' | 'customers_add_new' | 'customers_edit' | 'customers_profile' | 'customers_groups' | 'customers_ledger' | 'customers_due_adjust' | 'customers_prescriptions' | 'customers_reminders' | 'customers_appointments' | 'customers_communications'
  | 'suppliers_manage' | 'supplier_add' | 'supplier_edit' | 'supplier_payments' | 'supplier_due_list' | 'supplier_ledger'
  | 'purchases_new' | 'purchases_all' | 'purchase_returns'
  | 'expenses_all' | 'expense_add' | 'expense_edit' | 'expense_categories'
  | 'reports_sales' | 'reports_profit_loss' | 'reports_purchase' | 'reports_stock' | 'reports_low_stock' | 'reports_dead_stock' | 'reports_top_selling' | 'reports_customer' | 'reports_supplier' | 'reports_expense' | 'reports_sales_by_user' | 'reports_payment' | 'reports_customer_due' | 'reports_tax' | 'reports_batch' | 'reports_medicine' | 'reports_register' | 'reports_activity_log' | 'reports_custom_builder'
  | 'ai_assistant' | 'ai_inventory_optimization' | 'ai_customer_segmentation' | 'ai_basket_analysis' | 'ai_text_assistant' | 'ai_voice_assistant'
  | 'hr_staff' | 'hr_attendance' | 'hr_shifts'
  | 'billing_institutional'
  | 'compliance_controlled_substances_advanced'
  | 'clinical_compounding' | 'clinical_mtm'
  | 'system_general' | 'system_profile' | 'system_user_management' | 'system_roles' | 'system_payment_methods' | 'system_print' | 'system_hardware' | 'system_data' | 'system_audit_log' | 'system_trash' | 'system_custom_fields' | 'system_license' | 'system_security' | 'system_interface_editor' | 'system_controls' | 'system_theme_editor' | 'system_about'
  | 'help_user_manual' | 'help_dev_docs' | 'help_privacy_policy' | 'help_terms' | 'help_eula'
  | 'forgot_password';

export type UserRole = 'cashier' | 'admin' | 'developer' | 'pharmacist';

export interface NavItemConfig {
  id: string;
  page: Page;
  label: string; 
  adminOnly?: boolean;
  isVisible: boolean;
}

export interface NavGroupConfig {
  id: string;
  title: string; 
  icon: string; 
  pages: Page[];
  children: NavItemConfig[];
  adminOnly?: boolean;
  isVisible: boolean;
}

export interface BaseItem {
    id: string;
    deletedAt?: string;
    customFields?: Record<string, any>;
}

export interface User extends BaseItem {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
}

export interface Store extends BaseItem {
  name: string;
}

export interface Category extends BaseItem {
  name: string;
}

export interface Manufacturer extends BaseItem {
  name: string;
}

export interface Unit extends BaseItem {
  name: string;
}

export interface CustomerGroup extends BaseItem {
    name: string;
}

export interface ProductVariation extends BaseItem {
    name: string;
    sku: string;
    mrp: number; // Maximum Retail Price
    costPrice: number;
    reorderPoint: number;
    batches: Batch[];
    imageUrl?: string;
}

export interface Batch extends BaseItem {
    batchNumber?: string;
    expiryDate: string;
    costPrice: number;
    stockByStore: { [storeId: string]: number };
}

export interface Product extends BaseItem {
    name: string;
    brand: string;
    category: string;
    genericName: string;
    strength: string;
    dosageForm: string;
    medicineType: 'Generic' | 'OTC' | 'Prescription';
    shelfLocation: string;
    isTaxable?: boolean;
    taxRate?: number; // Optional per-product tax rate
    isControlled?: boolean;
    variations: ProductVariation[];
}

export interface Customer extends BaseItem {
  customId?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  businessName: string;
  taxNumber: string;
  groupId: string;
  payTerm: string;
  joinDate: string;
  openingBalance: number;
  creditLimit: number;
  loyaltyPoints: number;
}

export interface SaleProduct {
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    quantity: number;
    unitPrice: number;
    unitCost: number;
    isVerified?: boolean;
    verifiedBy?: string; // User ID
    verifiedByName?: string; // User Name
    verifiedAt?: string; // ISO Timestamp
}

export interface Sale extends BaseItem {
  invoiceId: string;
  date: string;
  storeId: string;
  customerId: string;
  customerName: string;
  products: SaleProduct[];
  subtotal: number;
  discountCode?: string;
  discountAmount?: number;
  redeemedPoints?: number;
  redeemedAmount?: number;
  taxAmount: number;
  amount: number;
  totalPaid: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Partial' | 'Due';
  status: 'Completed' | 'Pending' | 'Cancelled';
  shippingStatus: 'Pending' | 'Shipped' | 'Delivered';
  soldBy: string;
}

export interface Supplier extends BaseItem {
  company: string;
  name: string;
  phone: string;
  address: string;
  openingBalance: number;
}

export interface PurchaseProduct {
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    quantity: number;
    unitCost: number;
    batchNumber?: string;
    expiryDate: string;
}

export interface Purchase extends BaseItem {
    invoiceId: string;
    purchaseDate: string;
    supplierId: string;
    supplierName: string;
    storeId: string;
    products: PurchaseProduct[];
    totalCost: number;
    shippingCost?: number;
    paidAmount: number;
    paymentStatus: 'Paid' | 'Partial' | 'Due';
    status?: 'Received' | 'Pending';
    notes?: string;
}

export interface Expense extends BaseItem {
    date: string;
    categoryId: string;
    categoryName: string;
    title: string;
    amount: number;
    paymentMethod: 'Cash' | 'Bank' | 'Mobile' | 'Cheque';
    paidTo?: string;
    notes?: string;
}

export interface Discount extends BaseItem {
    code: string;
    percentage: number;
    isActive: boolean;
}

export interface Subscription extends BaseItem {
    customerId: string;
    customerName: string;
    productId: string;
    productName: string;
    variationId: string;
    variationName: string;
    quantity: number;
    frequencyDays: number;
    startDate: string;
    status: 'active' | 'paused' | 'cancelled';
}

export interface Reminder extends BaseItem {
    customerId: string;
    customerName: string;
    type: 'General' | 'Refill' | 'Appointment';
    reminderDate: string;
    message: string;
    status: 'Scheduled' | 'Sent' | 'Cancelled';
}

export interface StockEntry extends BaseItem {
    date: string;
    productId: string;
    productName: string;
    variationId: string;
    variationName: string;
    storeId: string;
    quantity: number;
    supplier: string;
    referenceNumber: string;
    batchNumber?: string;
    costPrice: number;
    expiryDate: string;
}

export interface StockAdjustment extends BaseItem {
    date: string;
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    sku: string;
    storeId: string;
    type: 'addition' | 'subtraction';
    quantity: number;
    reason: string;
}

export interface StockTransfer extends BaseItem {
    date: string;
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    quantity: number;
    fromLocationId: string;
    fromLocation: string;
    toLocationId: string;
    toLocation: string;
    status: 'pending' | 'in_transit' | 'completed';
}

export interface CustomerPayment extends BaseItem {
    date: string;
    customerId: string;
    customerName: string;
    amount: number;
    paymentMethod: 'Cash' | 'Bank' | 'Mobile' | 'Adjustment' | string;
    notes?: string;
    adjustmentType?: 'Single' | 'Bulk';
}

export interface SupplierPayment extends BaseItem {
    date: string;
    supplierId: string;
    supplierName: string;
    amount: number;
    paymentMethod: 'Cash' | 'Bank';
    notes?: string;
}

export interface SaleReturn extends BaseItem {
    date: string;
    originalInvoiceId: string;
    customerId: string;
    customerName: string;
    returnedProducts: {
        medicineId: string;
        medicineName: string;
        variationId: string;
        variationName: string;
        quantity: number;
        unitPrice: number;
    }[];
    refundAmount: number;
    refundPaid: number;
}

export interface PurchaseReturn extends BaseItem {
    date: string;
    originalPurchaseInvoiceId: string;
    supplierId: string;
    supplierName: string;
    returnedProducts: {
        medicineId: string;
        medicineName: string;
        variationId: string;
        variationName: string;
        quantity: number;
        unitCost: number;
    }[];
    returnAmount: number;
}

export interface ExpenseCategory extends BaseItem {
    name: string;
}

export interface AuditLog extends BaseItem {
    timestamp: string;
    userId: string;
    userName: string;
    action: string;
    details: string;
}

export interface License extends BaseItem {
    key: string;
    customerName: string;
    createdAt: string;
    expiresAt: string;
    status: 'active' | 'revoked' | 'expired';
}

export interface PrescribedMedicine extends BaseItem {
    medicineId: string;
    medicineName: string;
    variationId: string;
    variationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: number;
}

export interface Prescription extends BaseItem {
    customerId: string;
    customerName: string;
    doctorName: string;
    date: string;
    medicines: PrescribedMedicine[];
    refillsAllowed: number;
    status: 'Active' | 'Completed' | 'Cancelled';
    imageUrl?: string;
}

export interface CustomFieldDefinition extends BaseItem {
    entity: 'Customer' | 'Product' | 'Sale' | 'Supplier' | 'Purchase' | 'Expense' | 'User';
    name: string; // programmatic name, e.g., 'loyalty_id'
    label: string; // display name, e.g., 'Loyalty ID'
    type: 'text' | 'number' | 'date' | 'boolean';
    isRequired: boolean;
    showInTable: boolean;
}

export interface AttendanceRecord extends BaseItem {
    userId: string;
    userName: string;
    date: string; // YYYY-MM-DD
    clockInTime: string; // ISO string
    clockOutTime?: string; // ISO string
    storeId: string;
}

export interface Shift extends BaseItem {
    userId: string;
    userName:string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:MM
    endTime: string; // HH:MM
    storeId: string;
    notes?: string;
}

export interface Appointment extends BaseItem {
    customerId: string;
    customerName: string;
    serviceType: string;
    startTime: string; // ISO Date string
    endTime: string; // ISO Date string
    pharmacistId?: string;
    pharmacistName?: string;
    notes?: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No-Show';
}

export interface ControlledSubstanceLogEntry extends BaseItem {
    timestamp: string;
    productId: string;
    productName: string;
    variationId: string;
    variationName: string;
    transactionType: 'Sale' | 'Purchase' | 'Sale Return' | 'Purchase Return' | 'Adjustment (addition)' | 'Adjustment (subtraction)' | 'Dispense';
    quantityChange: number; // Positive for increase, negative for decrease
    stockBefore: number;
    stockAfter: number;
    referenceId: string; // e.g., Sale Invoice ID, Purchase Invoice ID, or reason
    userId: string;
    userName: string;
    storeId: string;
    patientSignatureName?: string;
    signatureDataUrl?: string; // Base64 Data URL of the signature image
}

export interface InstitutionalClient extends BaseItem {
  name: string;
  contactPerson: string;
  contactEmail: string;
  phone: string;
  billingAddress: string;
  paymentTerms: 'Net 15' | 'Net 30' | 'Net 60' | 'Due on receipt';
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice extends BaseItem {
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  invoiceDate: string; // ISO Date string
  dueDate: string; // ISO Date string
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  amountPaid: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Partial' | 'Overdue';
}

export interface PendingControlledSubstancePickup extends BaseItem {
    saleId: string;
    saleInvoiceId: string;
    patientName: string;
    productId: string;
    productName: string;
    variationId: string;
    variationName: string;
    quantity: number;
}

export interface CompoundingFormula extends BaseItem {
    name: string;
    ingredients: {
        name: string;
        quantity: number;
        unit: 'mg' | 'g' | 'mL' | 'qs';
    }[];
    instructions: string;
}

export interface CompoundedProductLog extends BaseItem {
    date: string; // ISO Date string
    formulaId: string;
    formulaName: string;
    ingredientsUsed: {
        name: string;
        lotNumber: string;
    }[];
    beyondUseDate: string; // ISO Date string
    preparedBy: string; // User Name
    verifiedBy: string; // User Name
}

export interface MtmCase extends BaseItem {
    customerId: string;
    customerName: string;
    status: 'Needs CMR' | 'Follow-up Required' | 'Completed';
    nextReviewDate: string; // ISO Date string
    lastInterventionDate?: string; // ISO Date string
}

export interface ClinicalIntervention extends BaseItem {
    date: string; // ISO Date string
    customerId: string;
    customerName: string;
    problem: string;
    actionTaken: string;
    outcome: string;
    pharmacistId: string;
    pharmacistName: string;
}

export interface CommunicationWorkflow extends BaseItem {
  name: string;
  description: string;
  isActive: boolean;
}


export type AnyItem = Product | Customer | Sale | Supplier | Expense | User;
export type ItemType = 'Product' | 'Customer' | 'Sale' | 'Supplier' | 'Expense' | 'User';

export interface PaymentMethodType {
  id: string;
  name: string;
}

export interface Settings {
    pharmacyName: string;
    pharmacyBio: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    logoUrl: string;
    currencySymbol: string;
    currencyPosition: 'before' | 'after';
    taxRate: number;
    isTaxInclusive: boolean;
    lowStockThreshold: number;
    autoPrintAfterSale: boolean;
    // Loyalty Program
    loyaltyEnabled: boolean;
    loyaltyPointsPerDollar: number;
    loyaltyPointValue: number; // How much 1 point is worth in currency
    // Print settings
    paperWidth: number;
    fontSize: number;
    fontFamily: string;
    showLogo: boolean;
    showAddress: boolean;
    showPhoneEmail: boolean;
    receiptHeader: string;
    receiptFooter: string;
    showInvoiceId: boolean;
    showDateTime: boolean;
    showCustomerName: boolean;
    showSoldBy: boolean;
    showDiscountDetails: boolean;
    showTaxOnReceipt: boolean;
    showPaymentMethod: boolean;
    showBarcode: boolean;
    paymentMethods: PaymentMethodType[];
    taxId?: string;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

export type OfflineAction = 
    | { type: 'addSale'; payload: Sale & { offlineId: string } };

// For AI Quick Add
export interface AIQuickAddItem {
    sku: string;
    name: string;
}

export interface AIParsedSaleItem {
    sku: string;
    quantity: number;
}

// For AI Prescription Parsing
export interface AIParsedPrescriptionMedicine {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: number;
}

export interface AIParsedPrescription {
    patientName: string;
    doctorName: string;
    medicines: AIParsedPrescriptionMedicine[];
}
