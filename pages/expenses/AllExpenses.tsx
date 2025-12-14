import React, { useMemo, useState, useContext } from 'react';
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { Page } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ActionDropdown from '../../components/common/ActionDropdown';

interface AllExpensesProps {
    onEditExpense: (expenseId: string) => void;
}

const AllExpenses: React.FC<AllExpensesProps> = ({ onEditExpense }) => {
  const { expenses, expenseCategories, deleteExpense, customFieldDefinitions } = useContext(DataContext);
  const { settings } = useSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'Expense' && field.showInTable);
  }, [customFieldDefinitions]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        const categoryMatch = !filterCategory || e.categoryId === filterCategory;
        const searchMatch = searchTerm === '' || 
          e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (e.paidTo && e.paidTo.toLowerCase().includes(searchTerm.toLowerCase()));
        return categoryMatch && searchMatch;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, searchTerm, filterCategory]);

  const handleDeleteClick = (expenseId: string) => {
    setExpenseToDelete(expenseId);
    setIsConfirmOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (expenseToDelete) {
      deleteExpense(expenseToDelete);
      setIsConfirmOpen(false);
      setExpenseToDelete(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">All Expenses</h1>
            <p className="mt-1 text-text-secondary">View and manage all recorded business expenses.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-2">
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="form-select">
                  <option value="">All Categories</option>
                  {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input
                  type="text"
                  placeholder="Search by title or recipient..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="form-input w-full md:w-64"
              />
          </div>
        </header>

        <Card className="p-0">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th className="text-right">Amount</th>
                  <th>Paid To</th>
                   {customColumns.map(col => (
                    <th key={col.id}>{col.label}</th>
                  ))}
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map(e => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="font-medium">{e.title}</td>
                    <td>{e.categoryName}</td>
                    <td className="text-right font-semibold text-danger">{formatCurrency(e.amount, settings)}</td>
                    <td>{e.paidTo}</td>
                    {customColumns.map(col => (
                        <td key={col.id}>
                            {e.customFields?.[col.name] ?? '-'}
                        </td>
                    ))}
                    <td className="text-center">
                      <ActionDropdown actions={[
                            { label: 'Edit', onClick: () => onEditExpense(e.id), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                            { label: 'Delete', onClick: () => handleDeleteClick(e.id), className: 'text-danger', icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg> },
                       ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredExpenses.length === 0 && (
              <div className="text-center p-16 text-text-secondary">
                <p>No expenses found matching your search.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Move Expense to Trash"
        message={<p>Are you sure you want to move this expense to the trash? You can restore it later.</p>}
        confirmButtonText="Move to Trash"
        confirmButtonClassName="btn-danger"
      />
    </>
  );
};

export default AllExpenses;