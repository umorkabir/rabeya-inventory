
import React, { useState, useContext, useEffect, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { UserRole, Page } from '../../types';
import Icon from '../../components/Icon';
import { useLocalization } from '../../context/LocalizationContext';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const PAGE_GROUPS: { title: string, pages: { id: Page, label: string }[] }[] = [
  { title: 'Sales', pages: [ {id: 'sales_pos', label: 'POS'}, {id: 'sales_all', label: 'All Sales'}, {id: 'sales_returns', label: 'Returns'}, {id: 'sales_subscriptions', label: 'Subscriptions'}, {id: 'sales_discounts', label: 'Discounts'}, {id: 'print_receipt', label: 'Print Receipt'} ]},
  { title: 'Products', pages: [ {id: 'medicines_all', label: 'All Medicines'}, {id: 'medicines_add_new', label: 'Add New Medicine'}, {id: 'medicines_edit', label: 'Edit Medicine'}, {id: 'medicines_categories', label: 'Categories'}, {id: 'medicines_manufacturers', label: 'Brands'}, {id: 'medicines_units', label: 'Units'}, {id: 'medicines_update_price', label: 'Update Price'} ]},
  { title: 'Inventory', pages: [ {id: 'inventory_on_hand', label: 'Stock On Hand'}, {id: 'inventory_add_stock', label: 'Add Stock'}, {id: 'inventory_adjustments', label: 'Adjustments'}, {id: 'inventory_transfers', label: 'Transfers'}, {id: 'inventory_expiry', label: 'Expiry Report'}, {id: 'inventory_locations', label: 'Locations'} ]},
  { title: 'Customers', pages: [ {id: 'customers_all', label: 'All Customers'}, {id: 'customers_add_new', label: 'Add New Customer'}, {id: 'customers_edit', label: 'Edit Customer'}, {id: 'customers_profile', label: 'Customer Profile'}, {id: 'customers_groups', label: 'Groups'}, {id: 'customers_ledger', label: 'Ledger'}, {id: 'customers_prescriptions', label: 'Prescriptions'}, {id: 'customers_reminders', label: 'Reminders'} ]},
  { title: 'Suppliers', pages: [ {id: 'suppliers_manage', label: 'Manage Suppliers'}, {id: 'supplier_add', label: 'Add Supplier'}, {id: 'supplier_edit', label: 'Edit Supplier'}, {id: 'supplier_payments', label: 'Payments'}, {id: 'supplier_due_list', label: 'Due List'}, {id: 'supplier_ledger', label: 'Ledger'} ]},
  { title: 'Purchases', pages: [ {id: 'purchases_new', label: 'New Purchase'}, {id: 'purchase_returns', label: 'Returns'} ]},
  { title: 'Expenses', pages: [ {id: 'expenses_all', label: 'All Expenses'}, {id: 'expense_add', label: 'Add New Expense'}, {id: 'expense_edit', label: 'Edit Expense'}, {id: 'expense_categories', label: 'Categories'} ]},
  { title: 'Reports', pages: [ {id: 'reports_sales', label: 'Sales Report'}, {id: 'reports_purchase', label: 'Purchase Report'}, {id: 'reports_stock', label: 'Stock Report'}, {id: 'reports_customer', label: 'Customer Report'}, {id: 'reports_supplier', label: 'Supplier Report'}, {id: 'reports_profit_loss', label: 'Profit & Loss'}, {id: 'reports_expense', label: 'Expense Report'} ]},
  { title: 'System', pages: [ {id: 'reports_activity_log', label: 'Audit Log'}, {id: 'system_general', label: 'General Settings'} ]},
  { title: 'AI Tools', pages: [ {id: 'ai_assistant', label: 'AI Assistant'}, {id: 'ai_text_assistant', label: 'Text Assistant'}, {id: 'ai_voice_assistant', label: 'Voice Assistant'} ]}
];


const RolesPermissions: React.FC = () => {
    const { permissions, updatePermissions } = useContext(DataContext);
    const { addNotification } = useNotification();
    const { t } = useLocalization();
    const { user } = useAuth();
    const [selectedRole, setSelectedRole] = useState<UserRole>('cashier');
    const [localPermissions, setLocalPermissions] = useState(permissions);

    const editableRoles: UserRole[] = useMemo(() => {
        if (user?.role === 'developer') {
            return ['cashier', 'pharmacist', 'admin'];
        }
        return ['cashier', 'pharmacist'];
    }, [user]);

    useEffect(() => {
        setLocalPermissions(permissions);
    }, [permissions, selectedRole]);

    const handlePermissionChange = (page: Page, isChecked: boolean) => {
        const currentPermissions = localPermissions[selectedRole] || [];
        let newPermissions: Page[];

        if (isChecked) {
            newPermissions = [...currentPermissions, page];
        } else {
            newPermissions = currentPermissions.filter(p => p !== page);
        }
        
        setLocalPermissions(prev => ({
            ...prev,
            [selectedRole]: newPermissions
        }));
    };
    
    const handleSave = () => {
        try {
            updatePermissions(selectedRole, localPermissions[selectedRole]);
            addNotification(`Permissions for ${selectedRole} saved.`, 'success');
        } catch {
            addNotification(`Error saving permissions.`, 'error');
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Roles & Permissions</h1>
                    <p className="mt-1 text-text-secondary">Control which pages each user role can access.</p>
                </div>
                <button onClick={handleSave} className="btn btn-primary">
                    Save Changes
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="md:col-span-1">
                    <h2 className="text-xl font-semibold mb-4">Roles</h2>
                    <div className="space-y-2">
                        {editableRoles.map(role => (
                            <button
                                key={role}
                                onClick={() => setSelectedRole(role)}
                                className={`w-full text-left p-3 rounded-lg font-medium capitalize transition-colors ${selectedRole === role ? 'bg-primary text-white' : 'bg-subtle hover:bg-border'}`}
                            >
                                {role}
                            </button>
                        ))}
                         <div className="p-3 rounded-lg text-text-secondary bg-subtle cursor-not-allowed flex items-center gap-2">
                            <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"><path fillRule="evenodd" d="M8 1a3 3 0 0 0-3 3v1.259a3 3 0 0 0-1.5 2.592V12a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V7.851a3 3 0 0 0-1.5-2.592V4a3 3 0 0 0-3-3H8Zm-1.5 4.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z" clipRule="evenodd" /></svg></Icon>
                            <span className="capitalize">{user?.role === 'developer' ? 'Developer (Full Access)' : 'Admin / Developer'}</span>
                         </div>
                    </div>
                </Card>

                <Card className="md:col-span-3">
                    <h2 className="text-xl font-semibold mb-4 capitalize">{selectedRole} Permissions</h2>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                        {PAGE_GROUPS.map(group => (
                            <div key={group.title}>
                                <h3 className="font-semibold text-text-primary mb-2">{t(group.title.toLowerCase().replace(/ & /g, '_').replace(/ /g, '_') as any, group.title)}</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                    {group.pages.map(page => (
                                        <label key={page.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-subtle">
                                            <input
                                                type="checkbox"
                                                className="form-checkbox"
                                                checked={localPermissions[selectedRole]?.includes(page.id) || false}
                                                onChange={e => handlePermissionChange(page.id, e.target.checked)}
                                            />
                                            <span className="text-sm">{t(page.id as any, page.label)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default RolesPermissions;
