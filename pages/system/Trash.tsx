import React, { useContext, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Product, Customer, Sale, Supplier, Expense, User } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';
import Icon from '../../components/Icon';

type ItemType = 'Product' | 'Customer' | 'Sale' | 'Supplier' | 'Expense' | 'User';
type AnyItem = Product | Customer | Sale | Supplier | Expense | User;

const Trash: React.FC = () => {
    const { 
        trashedProducts, trashedCustomers, trashedSales, trashedSuppliers, trashedExpenses, trashedUsers,
        restoreItem, permanentlyDeleteItem 
    } = useContext(DataContext);
    const { addNotification } = useNotification();

    const [activeTab, setActiveTab] = useState<ItemType>('Product');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ item: AnyItem, type: ItemType } | null>(null);

    const dataMap: Record<ItemType, AnyItem[]> = {
        Product: trashedProducts,
        Customer: trashedCustomers,
        Sale: trashedSales,
        Supplier: trashedSuppliers,
        Expense: trashedExpenses,
        User: trashedUsers
    };

    const handleRestore = (item: AnyItem, type: ItemType) => {
        restoreItem(item.id, type);
        addNotification(`${type} restored successfully.`, 'success');
    };

    const handleDeleteClick = (item: AnyItem, type: ItemType) => {
        setItemToDelete({ item, type });
        setIsConfirmOpen(true);
    };
    
    const handleConfirmDelete = () => {
        if (itemToDelete) {
            permanentlyDeleteItem(itemToDelete.item.id, itemToDelete.type);
            addNotification(`${itemToDelete.type} permanently deleted.`, 'success');
            setIsConfirmOpen(false);
            setItemToDelete(null);
        }
    };
    
    const getItemName = (item: AnyItem, type: ItemType) => {
        switch (type) {
            case 'Sale': return (item as Sale).invoiceId;
            case 'Supplier': return (item as Supplier).company;
            case 'Expense': return (item as Expense).title;
            default: return (item as { name: string }).name;
        }
    };

    const TabButton: React.FC<{ type: ItemType, count: number }> = ({ type, count }) => (
        <button
          onClick={() => setActiveTab(type)}
          className={`px-3 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${
            activeTab === type
              ? 'bg-primary text-white shadow'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {type}s <span className="text-xs bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded-full">{count}</span>
        </button>
      );

    const currentItems = dataMap[activeTab];

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Trash</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                    Review and manage deleted items. Items can be restored or permanently deleted.
                </p>
            </header>
            
            <Card className="p-0">
                <div className="p-4 border-b dark:border-slate-700 flex items-center gap-2 flex-wrap">
                    {Object.keys(dataMap).map(key => (
                        <TabButton key={key} type={key as ItemType} count={dataMap[key as ItemType].length} />
                    ))}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase">{activeTab} Name</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase">Date Deleted</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {currentItems.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{getItemName(item, activeTab)}</td>
                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-400">{item.deletedAt ? new Date(item.deletedAt).toLocaleString() : 'N/A'}</td>
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center items-center space-x-2">
                                            <button onClick={() => handleRestore(item, activeTab)} className="text-sm font-semibold text-accent-600 hover:text-accent-800 flex items-center gap-1">
                                                <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.356 2.006 1.5 1.5 0 012.332-1.635 2.5 2.5 0 004.38-1.077l.08-.403.036-.184A.75.75 0 0113.5 10h3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-1.326a.75.75 0 01-.688-.75zM10 2.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM8.336 17.209a2.5 2.5 0 00-4.38 1.077l-.08.403-.036.184a.75.75 0 01-1.423-.464l.036-.184.08-.403a5.5 5.5 0 019.356-2.006 1.5 1.5 0 01-2.332 1.635zM10 17.5a.75.75 0 01-.75-.75v-3a.75.75 0 011.5 0v3a.75.75 0 01-.75-.75zM2.5 10a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM16.5 10a.75.75 0 01.75-.75h.75a.75.75 0 010 1.5h-.75a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon>
                                                Restore
                                            </button>
                                            <span className="text-slate-300 dark:text-slate-600">|</span>
                                            <button onClick={() => handleDeleteClick(item, activeTab)} className="text-sm font-semibold text-danger-600 hover:text-danger-800 flex items-center gap-1">
                                                <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.046.487.487.416.416.357.357.358.357.416.416.487.487.149-.046a.75.75 0 10.23 1.482A41.02 41.02 0 006 12.22v.443A2.75 2.75 0 008.75 15h2.5A2.75 2.75 0 0014 12.663v-.443c.795-.077 1.58-.22 2.365-.468a.75.75 0 10-.23-1.482l-.149.046-.487-.487-.416-.416-.357-.357-.358-.357-.416-.416-.487-.487-.149-.046a.75.75 0 10-.23-1.482A41.02 41.02 0 0014 3.78v-.03A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.67.093 2.5.26V6.44c-.422-.073-.847-.11-1.25-.11s-.828.037-1.25.11V4.26c.83-.167 1.66-.26 2.5-.26z" clipRule="evenodd" /></svg></Icon>
                                                Delete Forever
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                             {currentItems.length === 0 && (
                                <tr><td colSpan={3} className="text-center p-16 text-slate-500 dark:text-slate-400">The trash is empty for this category.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Permanent Deletion"
                message={
                    <>
                        <p className="font-bold text-danger">This action cannot be undone!</p>
                        <p className="mt-2">Are you sure you want to permanently delete "<strong>{itemToDelete ? getItemName(itemToDelete.item, itemToDelete.type) : ''}</strong>"? This item will be removed forever.</p>
                    </>
                }
                confirmButtonText="Yes, Delete Forever"
            />
        </div>
    );
};

export default Trash;