
import React, { useState, useEffect, useContext } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { Page } from './types';
import Dashboard from './pages/Dashboard';
import POS from './pages/sales/POS';
import AllSales from './pages/sales/AllSales';
import Returns from './pages/sales/Returns';
import Subscriptions from './pages/sales/Subscriptions';
import Discounts from './pages/sales/Discounts';
import PrintReceipt from './pages/sales/PrintReceipt';
import AllProducts from './pages/products/AllProducts';
import AddNewProduct from './pages/products/AddNewProduct';
import EditProduct from './pages/products/EditProduct';
import Categories from './pages/products/Categories';
import Manufacturers from './pages/products/Manufacturers';
import Units from './pages/products/Units';
import UpdatePrice from './pages/products/UpdatePrice';
import StockOnHand from './pages/inventory/StockOnHand';
import AddStock from './pages/inventory/AddStock';
import StockAdjustments from './pages/inventory/StockAdjustments';
import StockTransfers from './pages/inventory/StockTransfers';
import ExpiryReport from './pages/inventory/ExpiryReport';
import StorageLocations from './pages/inventory/StorageLocations';
import ControlledSubstancesLog from './pages/inventory/ControlledSubstancesLog';
import AllCustomers from './pages/customers/AllCustomers';
import AddNewCustomer from './pages/customers/AddNewCustomer';
import EditCustomer from './pages/customers/EditCustomer';
import CustomerProfile from './pages/customers/CustomerProfile';
import CustomerGroups from './pages/customers/CustomerGroups';
import CustomerLedger from './pages/customers/CustomerLedger';
import CustomerDueAdjust from './pages/customers/CustomerDueAdjust';
import Prescriptions from './pages/customers/Prescriptions';
import Reminders from './pages/customers/Reminders';
import Appointments from './pages/customers/Appointments';
import AutomatedCommunications from './pages/customers/AutomatedCommunications';
import ManageSuppliers from './pages/suppliers/ManageSuppliers';
import AddSupplier from './pages/suppliers/AddSupplier';
import EditSupplier from './pages/suppliers/EditSupplier';
import SupplierPayments from './pages/suppliers/SupplierPayments';
import SupplierDueList from './pages/suppliers/SupplierDueList';
import SupplierLedger from './pages/suppliers/SupplierLedger';
import NewPurchase from './pages/purchases/NewPurchase';
import AllPurchases from './pages/purchases/AllPurchases';
import PurchaseReturns from './pages/purchases/PurchaseReturns';
import AllExpenses from './pages/expenses/AllExpenses';
import AddNewExpense from './pages/expenses/AddNewExpense';
import EditExpense from './pages/expenses/EditExpense';
import ExpenseCategories from './pages/expenses/ExpenseCategories';
import SalesReport from './pages/reports/SalesReport';
import ProfitLossReport from './pages/reports/ProfitLossReport';
import PurchaseReport from './pages/reports/PurchaseReport';
import StockReport from './pages/reports/StockReport';
import LowStockReport from './pages/reports/LowStockReport';
import DeadStockReport from './pages/reports/DeadStockReport';
import TopSellingReport from './pages/reports/TopSellingReport';
import CustomerReport from './pages/reports/CustomerReport';
import SupplierReport from './pages/reports/SupplierReport';
import ExpenseReport from './pages/reports/ExpenseReport';
import SalesByUserReport from './pages/reports/SalesByUserReport';
import PaymentReport from './pages/reports/PaymentReport';
import CustomerDueReport from './pages/reports/CustomerDueReport';
import TaxReport from './pages/reports/TaxReport';
import BatchReport from './pages/reports/BatchReport';
import MedicineReport from './pages/reports/MedicineReport';
import RegisterReport from './pages/reports/RegisterReport';
import CustomReportBuilder from './pages/reports/CustomReportBuilder';
import AIAssistant from './pages/ai/AIAssistant';
import AIInventoryOptimization from './pages/ai/AIInventoryOptimization';
import AICustomerSegmentation from './pages/ai/AICustomerSegmentation';
import AIBasketAnalysis from './pages/ai/AIBasketAnalysis';
import TextAssistant from './pages/ai/TextAssistant';
import VoiceAssistant from './pages/ai/VoiceAssistant';
import StaffManagement from './pages/hr/StaffManagement';
import Attendance from './pages/hr/Attendance';
import ShiftScheduling from './pages/hr/ShiftScheduling';
import InstitutionalBilling from './pages/billing/InstitutionalBilling';
import AdvancedControlledSubstances from './pages/compliance/AdvancedControlledSubstances';
import DrugCompounding from './pages/clinical/DrugCompounding';
import MedicationTherapyManagement from './pages/clinical/MedicationTherapyManagement';
import UserManual from './pages/help/UserManual';
import DeveloperDocs from './pages/help/DeveloperDocs';
import PrivacyPolicy from './pages/help/PrivacyPolicy';
import TermsOfService from './pages/help/TermsOfService';
import EULA from './pages/help/EULA';
import { DataProvider, DataContext } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import { LocalizationProvider } from './context/LocalizationContext';
import { NotificationProvider } from './context/NotificationContext';
import NotificationContainer from './components/common/NotificationContainer';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPassword';
import AccessDenied from './pages/auth/AccessDenied';
import { OfflineSyncProvider } from './context/OfflineSyncContext';
import { HardwareProvider } from './context/HardwareContext';
import Settings from './pages/system/Settings';
import AuditLog from './pages/system/AuditLog';
import { DeveloperSettingsProvider } from './context/DeveloperSettingsContext';
import MaintenanceBanner from './components/common/MaintenanceBanner';
import About from './pages/system/About';


const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // States for specific item selections
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [viewingCustomerId, setViewingCustomerId] = useState<string | null>(null);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

  const { user } = useAuth();
  const { isLoading } = useContext(DataContext);

  const handleSetPage = (page: Page) => {
    setCurrentPage(page);
    // Reset specific item states when changing main page
    setEditingProductId(null);
    setEditingCustomerId(null);
    setViewingCustomerId(null);
    setEditingSupplierId(null);
  };
  
  const onEditProduct = (productId: string) => {
    setEditingProductId(productId);
    setCurrentPage('medicines_edit');
  };

  const onEditCustomer = (customerId: string) => {
    setEditingCustomerId(customerId);
    setCurrentPage('customers_edit');
  };

  const onSelectCustomer = (customerId: string) => {
    setViewingCustomerId(customerId);
    setCurrentPage('customers_profile');
  }

  const onEditSupplier = (supplierId: string) => {
    setEditingSupplierId(supplierId);
    setCurrentPage('supplier_edit');
  }

  const onEditExpense = (expenseId: string) => {
    setEditingExpenseId(expenseId);
    setCurrentPage('expense_edit');
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard setCurrentPage={handleSetPage} />;
      case 'sales_pos': return <POS setCurrentPage={handleSetPage} />;
      case 'sales_all': return <AllSales setCurrentPage={handleSetPage} />;
      case 'sales_returns': return <Returns />;
      case 'sales_subscriptions': return <Subscriptions />;
      case 'sales_discounts': return <Discounts />;
      case 'print_receipt': return <PrintReceipt setCurrentPage={handleSetPage} />;

      case 'medicines_all': return <AllProducts onEditMedicine={onEditProduct} />;
      case 'medicines_add_new': return <AddNewProduct onMedicineCreated={onEditProduct} />;
      case 'medicines_edit': return <EditProduct productId={editingProductId} setCurrentPage={handleSetPage} />;
      case 'medicines_categories': return <Categories />;
      case 'medicines_manufacturers': return <Manufacturers />;
      case 'medicines_units': return <Units />;
      case 'medicines_update_price': return <UpdatePrice />;
      
      case 'inventory_on_hand': return <StockOnHand />;
      case 'inventory_add_stock': return <AddStock />;
      case 'inventory_adjustments': return <StockAdjustments />;
      case 'inventory_transfers': return <StockTransfers />;
      case 'inventory_expiry': return <ExpiryReport />;
      case 'inventory_locations': return <StorageLocations />;
      case 'inventory_controlled_substances': return <ControlledSubstancesLog />;

      case 'customers_all': return <AllCustomers onEditCustomer={onEditCustomer} onViewCustomer={onSelectCustomer} />;
      case 'customers_add_new': return <AddNewCustomer onCustomerCreated={onEditCustomer} />;
      case 'customers_edit': return <EditCustomer customerId={editingCustomerId} setCurrentPage={handleSetPage} />;
      case 'customers_profile': return <CustomerProfile customerId={viewingCustomerId} setCurrentPage={handleSetPage} onEditCustomer={onEditCustomer}/>;
      case 'customers_groups': return <CustomerGroups />;
      case 'customers_ledger': return <CustomerLedger />;
      case 'customers_due_adjust': return <CustomerDueAdjust />;
      case 'customers_prescriptions': return <Prescriptions />;
      case 'customers_reminders': return <Reminders />;
      case 'customers_appointments': return <Appointments />;
      case 'customers_communications': return <AutomatedCommunications />;
      
      case 'suppliers_manage': return <ManageSuppliers onEditSupplier={onEditSupplier}/>;
      case 'supplier_add': return <AddSupplier onSupplierCreated={onEditSupplier} />;
      case 'supplier_edit': return <EditSupplier supplierId={editingSupplierId} setCurrentPage={handleSetPage} />;
      case 'supplier_payments': return <SupplierPayments />;
      case 'supplier_due_list': return <SupplierDueList />;
      case 'supplier_ledger': return <SupplierLedger />;

      case 'purchases_new': return <NewPurchase setCurrentPage={handleSetPage} />;
      case 'purchases_all': return <AllPurchases setCurrentPage={handleSetPage} />;
      case 'purchase_returns': return <PurchaseReturns />;
      
      case 'expenses_all': return <AllExpenses onEditExpense={onEditExpense} />;
      case 'expense_add': return <AddNewExpense setCurrentPage={handleSetPage} />;
      case 'expense_edit': return <EditExpense expenseId={editingExpenseId} setCurrentPage={handleSetPage} />;
      case 'expense_categories': return <ExpenseCategories />;
      
      case 'reports_sales': return <SalesReport />;
      case 'reports_profit_loss': return <ProfitLossReport />;
      case 'reports_purchase': return <PurchaseReport />;
      case 'reports_stock': return <StockReport />;
      case 'reports_low_stock': return <LowStockReport />;
      case 'reports_dead_stock': return <DeadStockReport />;
      case 'reports_top_selling': return <TopSellingReport />;
      case 'reports_customer': return <CustomerReport onViewCustomer={onSelectCustomer} onEditCustomer={onEditCustomer} />;
      case 'reports_supplier': return <SupplierReport onEditSupplier={onEditSupplier} />;
      case 'reports_expense': return <ExpenseReport />;
      case 'reports_sales_by_user': return <SalesByUserReport />;
      case 'reports_payment': return <PaymentReport />;
      case 'reports_customer_due': return <CustomerDueReport />;
      case 'reports_tax': return <TaxReport />;
      case 'reports_batch': return <BatchReport />;
      case 'reports_medicine': return <MedicineReport />;
      case 'reports_register': return <RegisterReport />;
      case 'reports_activity_log': return <AuditLog />;
      case 'reports_custom_builder': return <CustomReportBuilder />;

      case 'ai_assistant': return <AIAssistant />;
      case 'ai_inventory_optimization': return <AIInventoryOptimization />;
      case 'ai_customer_segmentation': return <AICustomerSegmentation />;
      case 'ai_basket_analysis': return <AIBasketAnalysis />;
      case 'ai_text_assistant': return <TextAssistant />;
      case 'ai_voice_assistant': return <VoiceAssistant />;

      case 'hr_staff': return <StaffManagement />;
      case 'hr_attendance': return <Attendance />;
      case 'hr_shifts': return <ShiftScheduling />;

      case 'billing_institutional': return <InstitutionalBilling />;
      
      case 'compliance_controlled_substances_advanced': return <AdvancedControlledSubstances />;
      case 'clinical_compounding': return <DrugCompounding />;
      case 'clinical_mtm': return <MedicationTherapyManagement />;
      
      case 'system_general':
      case 'system_profile':
      case 'system_user_management':
      case 'system_roles':
      case 'system_payment_methods':
      case 'system_print':
      case 'system_hardware':
      case 'system_data':
      case 'system_audit_log':
      case 'system_trash':
      case 'system_custom_fields':
      case 'system_license':
      case 'system_security':
      case 'system_interface_editor':
      case 'system_controls':
      case 'system_theme_editor':
      case 'system_about':
        return <Settings currentPage={currentPage} setCurrentPage={handleSetPage} />;

      case 'help_user_manual': return <UserManual />;
      case 'help_dev_docs': return <DeveloperDocs />;
      case 'help_privacy_policy': return <PrivacyPolicy />;
      case 'help_terms': return <TermsOfService />;
      case 'help_eula': return <EULA />;
      
      default: return <Dashboard setCurrentPage={handleSetPage} />;
    }
  };
  
  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-screen bg-bg-primary">
            <div className="flex flex-col items-center">
                <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-text-secondary">Loading Pharmacy Data...</p>
            </div>
        </div>
    );
  }

  if (!user) {
    if (currentPage === 'forgot_password') {
      return <ForgotPasswordPage onBackToLogin={() => handleSetPage('dashboard')} />;
    }
    return <LoginPage onForgotPassword={() => handleSetPage('forgot_password')} />;
  }

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <MaintenanceBanner />
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={handleSetPage}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          setCurrentPage={handleSetPage}
          onSelectMedicine={onEditProduct}
          onSelectCustomer={onSelectCustomer}
        />
        <main className={`flex-1 overflow-y-auto custom-scrollbar ${currentPage.startsWith('sales_') || currentPage.startsWith('system_') ? '' : 'p-6'}`}>
           {renderPage()}
        </main>
      </div>
      <NotificationContainer />
    </div>
  );
};


const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LocalizationProvider>
        <SettingsProvider>
          <NotificationProvider>
            <AuthProvider>
              <DataProvider>
                <OfflineSyncProvider>
                  <HardwareProvider>
                    <DeveloperSettingsProvider>
                      <AppContent />
                    </DeveloperSettingsProvider>
                  </HardwareProvider>
                </OfflineSyncProvider>
              </DataProvider>
            </AuthProvider>
          </NotificationProvider>
        </SettingsProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
};

export default App;
