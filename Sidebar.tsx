
import React, { useState, useMemo, useEffect } from 'react';
import { Page } from './types';
import Icon from './components/Icon';
import { useAuth } from './context/AuthContext';
import { useLocalization } from './context/LocalizationContext';
import Tooltip from './components/common/Tooltip';
import { useSettings } from './context/SettingsContext';
import { navIcons } from './config/navIcons';
import { APP_VERSION } from './config/version';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (isOpen: boolean) => void;
}

interface NavItemProps {
  page: Page;
  label: string;
  icon?: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  subItem?: boolean;
}

interface NavGroupProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  collapsed: boolean;
  isOpen: boolean;
  onToggle: () => void;
  hasActiveChild: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ page, label, icon, currentPage, onNavigate, collapsed, subItem = false }) => {
  const isActive = currentPage === page;

  const content = (
    <div
      className={`relative flex items-center w-full text-left p-2.5 rounded-lg transition-colors duration-200 text-sm font-medium ${
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
      }`}
    >
      {isActive && <div className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full"></div>}
      {icon && <Icon className="w-5 h-5 flex-shrink-0">{icon}</Icon>}
      {!collapsed && <span className={`ml-3 truncate ${isActive ? 'font-semibold' : ''}`}>{label}</span>}
    </div>
  );

  return (
    <li>
      <button onClick={() => onNavigate(page)} className="w-full">
        {collapsed && !subItem ? (
          <Tooltip text={label} position="right">
            {content}
          </Tooltip>
        ) : (
          content
        )}
      </button>
    </li>
  );
};

const NavGroup: React.FC<NavGroupProps> = ({ title, icon, children, collapsed, isOpen, onToggle, hasActiveChild }) => {
  if (collapsed) {
    return (
      <div className="relative group">
        <Tooltip text={title} position="right">
          <div className={`p-2.5 my-1 rounded-lg flex items-center w-full ${hasActiveChild ? 'bg-primary/10 text-primary' : 'text-text-secondary'}`}>
            <Icon className="w-5 h-5">{icon}</Icon>
          </div>
        </Tooltip>
        <div className="absolute left-full top-0 ml-2 w-48 bg-card border-border border rounded-lg p-2 hidden group-hover:block shadow-xl z-30">
          <p className="px-2.5 py-1 text-xs font-semibold text-text-secondary">{title}</p>
          <ul className="space-y-1">{children}</ul>
        </div>
      </div>
    );
  }

  return (
    <li>
      <button
        onClick={onToggle}
        className={`flex items-center justify-between w-full p-2.5 text-left rounded-lg transition-colors duration-200 text-sm font-medium ${hasActiveChild ? 'text-text-primary' : 'text-text-secondary hover:bg-subtle hover:text-text-primary'}`}
        aria-expanded={isOpen}
      >
        <div className="flex items-center">
          <Icon className="w-5 h-5">{icon}</Icon>
          <span className={`ml-3 ${hasActiveChild ? 'font-semibold' : ''}`}>{title}</span>
        </div>
        <Icon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg>
        </Icon>
      </button>
      {isOpen && <ul className="space-y-1 mt-1 pl-4 animate-fade-in-up">{children}</ul>}
    </li>
  );
};

const systemPages: Page[] = ['system_general', 'system_profile', 'system_user_management', 'system_roles', 'system_payment_methods', 'system_print', 'system_hardware', 'system_data', 'system_audit_log', 'system_trash', 'system_custom_fields', 'system_license', 'system_security', 'system_interface_editor', 'system_controls', 'system_theme_editor', 'system_about'];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, collapsed, setCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { user } = useAuth();
  const { t } = useLocalization();
  const { settings } = useSettings();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const { role } = user || {};
  const isPowerUser = role === 'admin' || role === 'developer';
  const isDeveloper = role === 'developer';

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    if (isMobileOpen) setIsMobileOpen(false);
  };
  
  const commonProps = { currentPage, onNavigate: handleNavigate, collapsed };
  
  // Use a hardcoded structure or context-based one here
  // Ideally this would come from a context if dynamic, but for this snippet
  // I will assume the structure logic is similar to previous file but simplified for brevity
  // in this specific file update.
  // Note: Since I don't have the full DataContext injected here, I'm using a static definition
  // based on the previous file content provided in prompt, but updated with imports.
  // Ideally this component should receive navConfig from props or context.
  
  // Re-creating the nav structure locally for this update since it was hardcoded in previous file
  // In a real refactor, use DataContext.navConfig
  
  const navConfig = useMemo(() => [
    { title: t('ai_tools'), icon: navIcons['ai_tools'], pages: ['ai_assistant', 'ai_inventory_optimization', 'ai_customer_segmentation', 'ai_basket_analysis'], children: [
      { page: "ai_assistant", label: t('ai_assistant'), adminOnly: true }, { page: "ai_inventory_optimization", label: t('ai_inventory_optimization'), adminOnly: true }, { page: "ai_customer_segmentation", label: t('ai_customer_segmentation'), adminOnly: true }, { page: "ai_basket_analysis", label: t('ai_basket_analysis'), adminOnly: true }
    ]},
    { title: t('billing'), icon: navIcons['billing'], adminOnly: true, pages: ['billing_institutional'], children: [{ page: "billing_institutional", label: t('institutional_billing') }] },
    { title: t('sales'), icon: navIcons['sales'], pages: ['sales_all', 'customers_due_adjust', 'sales_returns', 'sales_subscriptions', 'sales_discounts'], children: [
      { page: "sales_all", label: t('all_sales'), adminOnly: false }, { page: "customers_due_adjust", label: t('customers_due_adjust'), adminOnly: true }, { page: "sales_returns", label: t('returns'), adminOnly: true }, { page: "sales_subscriptions", label: t('subscriptions'), adminOnly: true }, { page: "sales_discounts", label: t('discounts'), adminOnly: true }
    ]},
    { title: t('products'), icon: navIcons['products'], pages: ['medicines_all', 'medicines_add_new', 'medicines_categories', 'medicines_manufacturers', 'medicines_units', 'medicines_update_price'], children: [
      { page: "medicines_all", label: t('all_medicines'), adminOnly: false }, { page: "medicines_add_new", label: t('add_new_medicine'), adminOnly: false }, { page: "medicines_categories", label: t('categories'), adminOnly: true }, { page: "medicines_manufacturers", label: t('brands'), adminOnly: true }, { page: "medicines_units", label: t('units'), adminOnly: true }, { page: "medicines_update_price", label: t('update_price'), adminOnly: true }
    ]},
    { title: t('inventory'), icon: navIcons['inventory'], pages: ['inventory_on_hand', 'inventory_add_stock', 'inventory_adjustments', 'inventory_transfers', 'inventory_expiry', 'inventory_locations', 'inventory_controlled_substances'], children: [
      { page: "inventory_on_hand", label: t('stock_on_hand'), adminOnly: false}, { page: "inventory_add_stock", label: t('add_stock'), adminOnly: false}, { page: "inventory_adjustments", label: t('adjustments'), adminOnly: true}, { page: "inventory_transfers", label: t('transfers'), adminOnly: true}, { page: "inventory_expiry", label: t('expiry_report'), adminOnly: false}, { page: "inventory_locations", label: t('locations'), adminOnly: true}, { page: "inventory_controlled_substances", label: t('controlled_substances'), adminOnly: true}
    ]},
    { title: t('customers'), icon: navIcons['customers'], pages: ['customers_all', 'customers_add_new', 'customers_groups', 'customers_ledger', 'customers_prescriptions', 'customers_reminders', 'customers_appointments', 'customers_communications'], children: [
      { page: "customers_all", label: t('all_customers'), adminOnly: false}, { page: "customers_add_new", label: t('add_new'), adminOnly: false}, { page: "customers_groups", label: t('groups'), adminOnly: true}, { page: "customers_ledger", label: t('ledger'), adminOnly: false}, { page: "customers_prescriptions", label: t('prescriptions'), adminOnly: false}, { page: "customers_reminders", label: t('reminders'), adminOnly: true}, { page: "customers_appointments", label: t('appointments'), adminOnly: false }, { page: 'customers_communications', label: t('automated_communications'), adminOnly: true}
    ]},
    { title: t('suppliers'), icon: navIcons['suppliers'], pages: ['suppliers_manage', 'supplier_add', 'supplier_payments', 'supplier_due_list', 'supplier_ledger'], adminOnly: true, children: [
        { page: "suppliers_manage", label: t('manage_suppliers')}, { page: "supplier_add", label: t('add_new')}, { page: "supplier_payments", label: t('supplier_payments')}, { page: "supplier_due_list", label: t('supplier_due_list')}, { page: "supplier_ledger", label: t('supplier_ledger')}
    ]},
    { title: t('purchases'), icon: navIcons['purchases'], pages: ['purchases_new', 'purchases_all', 'purchase_returns'], adminOnly: true, children: [
        { page: "purchases_new", label: t('new_purchase')}, { page: "purchases_all", label: t('all_purchases')}, { page: "purchase_returns", label: t('purchase_returns')}
    ]},
    { title: t('expenses'), icon: navIcons['expenses'], pages: ['expenses_all', 'expense_add', 'expense_categories'], adminOnly: true, children: [
        { page: "expenses_all", label: t('all_expenses')}, { page: "expense_add", label: "Add New Expense" }, { page: "expense_categories", label: t('expense_categories')}
    ]},
    { title: t('reports'), icon: navIcons['reports'], pages: ['reports_sales', 'reports_profit_loss', 'reports_purchase', 'reports_stock', 'reports_low_stock', 'reports_top_selling', 'reports_customer', 'reports_supplier', 'reports_expense', 'reports_sales_by_user', 'reports_payment', 'reports_customer_due', 'reports_tax', 'reports_batch', 'reports_medicine', 'reports_register', 'reports_custom_builder'], adminOnly: true, children: [
        { page: "reports_sales", label: t('sales_report')}, { page: "reports_profit_loss", label: t('profit_loss_report')}, { page: "reports_purchase", label: t('purchase_report')}, { page: "reports_stock", label: t('stock_report')}, { page: "reports_low_stock", label: t('low_stock_report')}, { page: "reports_top_selling", label: t('top_selling_report')}, { page: "reports_customer", label: t('customer_report')}, { page: "reports_supplier", label: t('supplier_report')}, { page: "reports_expense", label: t('expense_report')}, { page: "reports_sales_by_user", label: t('sales_by_user_report')}, { page: "reports_payment", label: t('payment_report')}, { page: "reports_customer_due", label: t('customer_due_report')}, { page: "reports_tax", label: t('reports_tax') }, { page: "reports_batch", label: t('reports_batch') }, { page: "reports_medicine", label: t('reports_medicine') }, { page: "reports_register", label: t('reports_register') }, { page: 'reports_custom_builder', label: t('custom_report_builder')}
    ]},
    { title: t('human_resources'), icon: navIcons['hr'], adminOnly: true, pages: ['hr_staff', 'hr_attendance', 'hr_shifts'], children: [
          { page: "hr_staff", label: t('staff') }, { page: "hr_attendance", label: t('attendance') }, { page: "hr_shifts", label: t('shifts') }
    ]},
    { title: t('clinical_services'), icon: navIcons['clinical'], adminOnly: true, pages: ['clinical_compounding', 'clinical_mtm'], children: [
          { page: "clinical_compounding", label: t('drug_compounding') }, { page: "clinical_mtm", label: t('medication_therapy_management') }
    ]},
    { title: t('compliance'), icon: navIcons['compliance'], adminOnly: true, pages: ['compliance_controlled_substances_advanced', 'reports_activity_log'], children: [
          { page: "compliance_controlled_substances_advanced", label: t('advanced_controlled_substances') }, { page: "reports_activity_log", label: t('full_audit_trails') }
    ]},
    { title: t('help_legal'), icon: navIcons['help'], adminOnly: true, pages: ['help_user_manual', 'help_dev_docs', 'help_privacy_policy', 'help_terms', 'help_eula'], children: [
        { page: "help_user_manual", label: t('user_manual')}, { page: "help_dev_docs", label: t('dev_docs')}, { page: "help_privacy_policy", label: t('privacy_policy')}, { page: "help_terms", label: t('terms_of_service')}, { page: "help_eula", label: t('eula')},
    ]}
  ], [t]);

  const filteredNavGroups = useMemo(() => {
    return navConfig
      .filter(g => isPowerUser || !g.adminOnly)
      .map(group => ({
        ...group,
        children: group.children.filter(c => isPowerUser || !c.adminOnly)
      }))
      .filter(g => g.children.length > 0);
  }, [navConfig, isPowerUser]);

  useEffect(() => {
    const activeGroup = navConfig.find(g => g.pages.includes(currentPage as any));
    if (activeGroup) {
      setOpenGroups(prev => ({ ...prev, [activeGroup.title]: true }));
    } else if (systemPages.includes(currentPage)) {
      setOpenGroups(prev => ({ ...prev, [t('settings')]: true }));
    }
  }, [currentPage, navConfig, t]);

  const toggleGroup = (title: string) => {
    setOpenGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };
  
  const sidebarContent = (
      <nav className="p-2 flex flex-col h-full">
          <div className="flex-shrink-0 mb-4">
            <div className={`flex items-center h-12 ${collapsed ? 'justify-center' : 'justify-between'}`}>
                {!collapsed && (
                  <div className="flex items-center cursor-pointer" onClick={() => handleNavigate('dashboard')}>
                    <span className="font-bold text-lg whitespace-nowrap px-2 text-primary">{settings.pharmacyName}</span>
                  </div>
                )}
                <button 
                  onClick={() => setCollapsed(!collapsed)} 
                  className="hidden lg:block p-2 rounded-full text-text-secondary hover:bg-subtle hover:text-text-primary"
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 10a.75.75 0 01.75-.75h12.59l-2.1-1.95a.75.75 0 111.02-1.1l3.5 3.25a.75.75 0 010 1.1l-3.5 3.25a.75.75 0 11-1.02-1.1l2.1-1.95H2.75A.75.75 0 012 10z" clipRule="evenodd" /></svg></Icon>
                </button>
            </div>
          </div>
                    
          <div className="flex-grow overflow-y-auto mt-4 pr-1 -mr-2.5 custom-scrollbar">
              <ul className="space-y-1">
                  <NavItem page="dashboard" label={t('dashboard')} icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>} {...commonProps} />
                  <NavItem page="sales_pos" label={t('pos')} icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.328 1.093-.828l3.498-8.823c.12-.303-.08-.63-.38-.63H4.25" /></svg>} {...commonProps} />
                  
                  <div className="pt-2">
                      {!collapsed && <p className="text-xs font-semibold uppercase text-text-secondary px-2.5 mb-1 tracking-wider">Menu</p>}
                      {filteredNavGroups.map(group => (
                          <NavGroup 
                            key={group.title} 
                            title={group.title} 
                            icon={group.icon} 
                            collapsed={collapsed} 
                            isOpen={!!openGroups[group.title]}
                            onToggle={() => toggleGroup(group.title)}
                            hasActiveChild={group.pages.includes(currentPage as any)}
                          >
                              {group.children.map(child => (
                                  <NavItem key={child.page} page={child.page as Page} label={child.label} {...commonProps} subItem />
                              ))}
                          </NavGroup>
                      ))}
                      {isDeveloper && (
                        <NavGroup 
                            title={t('developer_tools')}
                            icon={navIcons['developer']}
                            collapsed={collapsed} 
                            isOpen={!!openGroups[t('developer_tools')]}
                            onToggle={() => toggleGroup(t('developer_tools'))}
                            hasActiveChild={['system_roles', 'system_interface_editor', 'system_controls', 'system_theme_editor'].includes(currentPage)}
                        >
                            <NavItem page="system_controls" label="System Controls" {...commonProps} subItem />
                            <NavItem page="system_roles" label="Roles & Permissions" {...commonProps} subItem />
                            <NavItem page="system_interface_editor" label="Interface Editor" {...commonProps} subItem />
                            <NavItem page="system_theme_editor" label="Theme Editor" {...commonProps} subItem />
                        </NavGroup>
                      )}
                      {isPowerUser && (
                         <NavGroup 
                            title={t('settings')} 
                            icon={navIcons['settings']}
                            collapsed={collapsed} 
                            isOpen={!!openGroups[t('settings')]}
                            onToggle={() => toggleGroup(t('settings'))}
                            hasActiveChild={systemPages.includes(currentPage) && !(isDeveloper && ['system_roles', 'system_interface_editor', 'system_controls', 'system_theme_editor'].includes(currentPage))}
                        >
                            <NavItem page="system_general" label="General" {...commonProps} subItem />
                            <NavItem page="system_profile" label="My Profile" {...commonProps} subItem />
                            <NavItem page="system_user_management" label="Users" {...commonProps} subItem />
                            {!isDeveloper && <NavItem page="system_roles" label="Roles" {...commonProps} subItem />}
                            <NavItem page="system_payment_methods" label="Payment Methods" {...commonProps} subItem />
                            <NavItem page="system_print" label="Printing" {...commonProps} subItem />
                            <NavItem page="system_hardware" label="Hardware" {...commonProps} subItem />
                            <NavItem page="system_custom_fields" label="Custom Fields" {...commonProps} subItem />
                            <NavItem page="system_data" label="Data & Storage" {...commonProps} subItem />
                            <NavItem page="system_audit_log" label="Audit Log" {...commonProps} subItem />
                            <NavItem page="system_trash" label="Trash" {...commonProps} subItem />
                            <NavItem page="system_license" label="License" {...commonProps} subItem />
                            <NavItem page="system_security" label="Security" {...commonProps} subItem />
                            <NavItem page="system_about" label="About & Updates" {...commonProps} subItem />
                        </NavGroup>
                      )}
                  </div>
              </ul>
          </div>
          <div className="p-3 border-t border-border mt-auto">
              {!collapsed ? (
                  <div className="text-center text-xs text-text-secondary">
                      <p>v{APP_VERSION}</p>
                      <p>© {new Date().getFullYear()} {settings.pharmacyName}</p>
                  </div>
              ) : (
                  <div className="text-center text-xs text-text-secondary">v{APP_VERSION}</div>
              )}
          </div>
      </nav>
  );

  return (
    <>
      <div 
        className={`fixed inset-0 z-30 lg:hidden transition-opacity ${isMobileOpen ? 'bg-black/60 backdrop-blur-sm' : 'pointer-events-none opacity-0'}`}
        onClick={() => setIsMobileOpen(false)}
      ></div>
      <aside className={`fixed lg:relative lg:flex-shrink-0 top-0 left-0 h-full bg-card border-r border-border z-40 w-72 transition-all duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 ${collapsed ? 'lg:w-20' : 'lg:w-72'}`}>
        {user ? sidebarContent : null}
      </aside>
    </>
  );
};

export default Sidebar;
