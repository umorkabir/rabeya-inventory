import { NavGroupConfig } from '../types';

export const DEFAULT_NAV_CONFIG: NavGroupConfig[] = [
    { id: 'g1', title: 'ai_tools', icon: 'ai_tools', isVisible: true, adminOnly: true, pages: ['ai_assistant', 'ai_inventory_optimization', 'ai_customer_segmentation', 'ai_basket_analysis'], children: [
      { id: 'c1-1', page: "ai_assistant", label: 'ai_assistant', isVisible: true, adminOnly: true }, 
      { id: 'c1-2', page: "ai_inventory_optimization", label: 'ai_inventory_optimization', isVisible: true, adminOnly: true }, 
      { id: 'c1-3', page: "ai_customer_segmentation", label: 'ai_customer_segmentation', isVisible: true, adminOnly: true }, 
      { id: 'c1-4', page: "ai_basket_analysis", label: 'ai_basket_analysis', isVisible: true, adminOnly: true }
    ]},
    { id: 'g2', title: 'billing', icon: 'billing', isVisible: true, adminOnly: true, pages: ['billing_institutional'], children: [
          { id: 'c2-1', page: "billing_institutional", label: 'institutional_billing', isVisible: true }
    ]},
    { id: 'g3', title: 'sales', icon: 'sales', isVisible: true, pages: ['sales_all', 'customers_due_adjust', 'sales_returns', 'sales_subscriptions', 'sales_discounts'], children: [
      { id: 'c3-1', page: "sales_all", label: 'all_sales', isVisible: true }, 
      { id: 'c3-2', page: "customers_due_adjust", label: 'customers_due_adjust', isVisible: true, adminOnly: true }, 
      { id: 'c3-3', page: "sales_returns", label: 'returns', isVisible: true, adminOnly: true }, 
      { id: 'c3-4', page: "sales_subscriptions", label: 'subscriptions', isVisible: true, adminOnly: true }, 
      { id: 'c3-5', page: "sales_discounts", label: 'discounts', isVisible: true, adminOnly: true }
    ]},
    { id: 'g4', title: 'products', icon: 'products', isVisible: true, pages: ['medicines_all', 'medicines_add_new', 'medicines_categories', 'medicines_manufacturers', 'medicines_units', 'medicines_update_price'], children: [
      { id: 'c4-1', page: "medicines_all", label: 'all_medicines', isVisible: true }, 
      { id: 'c4-2', page: "medicines_add_new", label: 'add_new_medicine', isVisible: true }, 
      { id: 'c4-3', page: "medicines_categories", label: 'categories', isVisible: true, adminOnly: true }, 
      { id: 'c4-4', page: "medicines_manufacturers", label: 'brands', isVisible: true, adminOnly: true }, 
      { id: 'c4-5', page: "medicines_units", label: 'units', isVisible: true, adminOnly: true }, 
      { id: 'c4-6', page: "medicines_update_price", label: 'update_price', isVisible: true, adminOnly: true }
    ]},
    { id: 'g5', title: 'inventory', icon: 'inventory', isVisible: true, pages: ['inventory_on_hand', 'inventory_add_stock', 'inventory_adjustments', 'inventory_transfers', 'inventory_expiry', 'inventory_locations', 'inventory_controlled_substances'], children: [
      { id: 'c5-1', page: "inventory_on_hand", label: 'stock_on_hand', isVisible: true }, 
      { id: 'c5-2', page: "inventory_add_stock", label: 'add_stock', isVisible: true }, 
      { id: 'c5-3', page: "inventory_adjustments", label: 'adjustments', isVisible: true, adminOnly: true}, 
      { id: 'c5-4', page: "inventory_transfers", label: 'transfers', isVisible: true, adminOnly: true}, 
      { id: 'c5-5', page: "inventory_expiry", label: 'expiry_report', isVisible: true }, 
      { id: 'c5-6', page: "inventory_locations", label: 'locations', isVisible: true, adminOnly: true}, 
      { id: 'c5-7', page: "inventory_controlled_substances", label: 'controlled_substances', isVisible: true, adminOnly: true}
    ]},
    { id: 'g6', title: 'customers', icon: 'customers', isVisible: true, pages: ['customers_all', 'customers_add_new', 'customers_groups', 'customers_ledger', 'customers_prescriptions', 'customers_reminders', 'customers_appointments', 'customers_communications'], children: [
      { id: 'c6-1', page: "customers_all", label: 'all_customers', isVisible: true }, 
      { id: 'c6-2', page: "customers_add_new", label: 'add_new', isVisible: true }, 
      { id: 'c6-3', page: "customers_groups", label: 'groups', isVisible: true, adminOnly: true}, 
      { id: 'c6-4', page: "customers_ledger", label: 'ledger', isVisible: true }, 
      { id: 'c6-5', page: "customers_prescriptions", label: 'prescriptions', isVisible: true }, 
      { id: 'c6-6', page: "customers_reminders", label: 'reminders', isVisible: true, adminOnly: true}, 
      { id: 'c6-7', page: "customers_appointments", label: 'appointments', isVisible: true }, 
      { id: 'c6-8', page: 'customers_communications', label: 'automated_communications', isVisible: true, adminOnly: true}
    ]},
    { id: 'g7', title: 'suppliers', icon: 'suppliers', isVisible: true, pages: ['suppliers_manage', 'supplier_add', 'supplier_payments', 'supplier_due_list', 'supplier_ledger'], adminOnly: true, children: [
        { id: 'c7-1', page: "suppliers_manage", label: 'manage_suppliers', isVisible: true }, 
        { id: 'c7-2', page: "supplier_add", label: 'add_new', isVisible: true }, 
        { id: 'c7-3', page: "supplier_payments", label: 'supplier_payments', isVisible: true }, 
        { id: 'c7-4', page: "supplier_due_list", label: 'supplier_due_list', isVisible: true }, 
        { id: 'c7-5', page: "supplier_ledger", label: 'supplier_ledger', isVisible: true }
    ]},
    { id: 'g8', title: 'purchases', icon: 'purchases', isVisible: true, pages: ['purchases_new', 'purchases_all', 'purchase_returns'], adminOnly: true, children: [
        { id: 'c8-1', page: "purchases_new", label: 'new_purchase', isVisible: true }, 
        { id: 'c8-2', page: "purchases_all", label: 'all_purchases', isVisible: true }, 
        { id: 'c8-3', page: "purchase_returns", label: 'purchase_returns', isVisible: true }
    ]},
    { id: 'g9', title: 'expenses', icon: 'expenses', isVisible: true, pages: ['expenses_all', 'expense_add', 'expense_categories'], adminOnly: true, children: [
        { id: 'c9-1', page: "expenses_all", label: 'all_expenses', isVisible: true }, 
        { id: 'c9-2', page: "expense_add", label: "Add New Expense", isVisible: true }, 
        { id: 'c9-3', page: "expense_categories", label: 'expense_categories', isVisible: true }
    ]},
    { id: 'g10', title: 'reports', icon: 'reports', isVisible: true, pages: ['reports_sales', 'reports_profit_loss', 'reports_purchase', 'reports_stock', 'reports_low_stock', 'reports_top_selling', 'reports_customer', 'reports_supplier', 'reports_expense', 'reports_sales_by_user', 'reports_payment', 'reports_customer_due', 'reports_tax', 'reports_batch', 'reports_medicine', 'reports_register', 'reports_custom_builder'], adminOnly: true, children: [
        { id: 'c10-1', page: "reports_sales", label: 'sales_report', isVisible: true }, 
        { id: 'c10-2', page: "reports_profit_loss", label: 'profit_loss_report', isVisible: true }, 
        { id: 'c10-3', page: "reports_purchase", label: 'purchase_report', isVisible: true }, 
        { id: 'c10-4', page: "reports_stock", label: 'stock_report', isVisible: true }, 
        { id: 'c10-5', page: "reports_low_stock", label: 'low_stock_report', isVisible: true }, 
        { id: 'c10-6', page: "reports_top_selling", label: 'top_selling_report', isVisible: true }, 
        { id: 'c10-7', page: "reports_customer", label: 'customer_report', isVisible: true }, 
        { id: 'c10-8', page: "reports_supplier", label: 'supplier_report', isVisible: true }, 
        { id: 'c10-9', page: "reports_expense", label: 'expense_report', isVisible: true }, 
        { id: 'c10-10', page: "reports_sales_by_user", label: 'sales_by_user_report', isVisible: true }, 
        { id: 'c10-11', page: "reports_payment", label: 'payment_report', isVisible: true }, 
        { id: 'c10-12', page: "reports_customer_due", label: 'customer_due_report', isVisible: true }, 
        { id: 'c10-13', page: "reports_tax", label: 'reports_tax', isVisible: true }, 
        { id: 'c10-14', page: "reports_batch", label: 'reports_batch', isVisible: true }, 
        { id: 'c10-15', page: "reports_medicine", label: 'reports_medicine', isVisible: true }, 
        { id: 'c10-16', page: "reports_register", label: 'reports_register', isVisible: true }, 
        { id: 'c10-17', page: 'reports_custom_builder', label: 'custom_report_builder', isVisible: true }
    ]},
    { id: 'g11', title: 'human_resources', icon: 'hr', isVisible: true, adminOnly: true, pages: ['hr_staff', 'hr_attendance', 'hr_shifts'], children: [
          { id: 'c11-1', page: "hr_staff", label: 'staff', isVisible: true },
          { id: 'c11-2', page: "hr_attendance", label: 'attendance', isVisible: true },
          { id: 'c11-3', page: "hr_shifts", label: 'shifts', isVisible: true }
    ]},
    { id: 'g12', title: 'clinical_services', icon: 'clinical', isVisible: true, adminOnly: true, pages: ['clinical_compounding', 'clinical_mtm'], children: [
          { id: 'c12-1', page: "clinical_compounding", label: 'drug_compounding', isVisible: true },
          { id: 'c12-2', page: "clinical_mtm", label: 'medication_therapy_management', isVisible: true }
    ]},
    { id: 'g13', title: 'compliance', icon: 'compliance', isVisible: true, adminOnly: true, pages: ['compliance_controlled_substances_advanced', 'reports_activity_log'], children: [
          { id: 'c13-1', page: "compliance_controlled_substances_advanced", label: 'advanced_controlled_substances', isVisible: true },
          { id: 'c13-2', page: "reports_activity_log", label: 'full_audit_trails', isVisible: true }
    ]},
    { id: 'g14', title: 'help_legal', icon: 'help', isVisible: true, adminOnly: true, pages: ['help_user_manual', 'help_dev_docs', 'help_privacy_policy', 'help_terms', 'help_eula'], children: [
        { id: 'c14-1', page: "help_user_manual", label: 'user_manual', isVisible: true }, 
        { id: 'c14-2', page: "help_dev_docs", label: 'dev_docs', isVisible: true }, 
        { id: 'c14-3', page: "help_privacy_policy", label: 'privacy_policy', isVisible: true }, 
        { id: 'c14-4', page: "help_terms", label: 'terms_of_service', isVisible: true }, 
        { id: 'c14-5', page: "help_eula", label: 'eula', isVisible: true },
    ]}
];