import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataContext';
import { Reminder } from '../../types';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import ManagementPageLayout from '../../components/common/ManagementPageLayout';
import Icon from '../../components/Icon';
import Tooltip from '../../components/common/Tooltip';
import { useLocalization } from '../../context/LocalizationContext';

const Reminders: React.FC = () => {
  const { reminders, customers, addReminder, updateReminder, deleteReminder } = useContext(DataContext);
  const { t } = useLocalization();
  
  const getInitialState = () => ({
    customerId: customers[0]?.id || '',
    type: 'General' as Reminder['type'],
    reminderDate: new Date().toISOString().split('T')[0],
    message: '',
  });

  const [formState, setFormState] = useState(getInitialState());
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [reminderToDelete, setReminderToDelete] = useState<Reminder | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  const inputStyles = "block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  useEffect(() => {
    if (editingReminder) {
      setFormState({
        customerId: editingReminder.customerId,
        type: editingReminder.type,
        reminderDate: new Date(editingReminder.reminderDate).toISOString().split('T')[0],
        message: editingReminder.message,
      });
    } else {
      setFormState(getInitialState());
    }
  }, [editingReminder, customers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.customerId || !formState.message.trim()) {
        alert("Please select a customer and enter a message.");
        return;
    };
    
    const customer = customers.find(c => c.id === formState.customerId);
    if(!customer) {
        alert("Selected customer not found.");
        return;
    }

    setSaveStatus('saving');
    try {
        if (editingReminder) {
            updateReminder({ 
                ...editingReminder, 
                ...formState,
                customerName: customer.name,
            });
        } else {
            addReminder({ 
                ...formState,
                customerName: customer.name,
                status: 'Scheduled',
            });
        }
        setSaveStatus('saved');
        handleCancelEdit();
    } catch {
        setSaveStatus('error');
    } finally {
        setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };
  
  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
  };
  
  const handleDeleteClick = (reminder: Reminder) => {
    setReminderToDelete(reminder);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (reminderToDelete) {
      deleteReminder(reminderToDelete.id);
      setIsConfirmOpen(false);
      setReminderToDelete(null);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingReminder(null);
  };

  const handleUpdateStatus = (reminder: Reminder, status: Reminder['status']) => {
    updateReminder({ ...reminder, status });
  }

  const getStatusBadge = (status: Reminder['status']) => {
    const styles = {
      Scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
      Sent: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200',
      Cancelled: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
    };
    return <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
  };

  const formNode = (
    <div className="space-y-4">
      <div>
        <label htmlFor="customerId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Customer</label>
        <select id="customerId" name="customerId" value={formState.customerId} onChange={handleInputChange} className={`mt-1 ${inputStyles}`} required>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
       <div>
        <label htmlFor="type" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
        <select id="type" name="type" value={formState.type} onChange={handleInputChange} className={`mt-1 ${inputStyles}`} required>
            <option>General</option>
            <option>Refill</option>
            <option>Appointment</option>
        </select>
      </div>
       <div>
        <label htmlFor="reminderDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Reminder Date</label>
        <input type="date" id="reminderDate" name="reminderDate" value={formState.reminderDate} onChange={handleInputChange} className={`mt-1 ${inputStyles}`} required />
      </div>
       <div>
        <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Message</label>
        <textarea id="message" name="message" value={formState.message} onChange={handleInputChange} rows={4} className={`mt-1 ${inputStyles}`} required />
      </div>
    </div>
  );

  const listNode = (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
            <tr>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Customer</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Date</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Message</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center">Status</th>
              <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {reminders.sort((a,b) => new Date(b.reminderDate).getTime() - new Date(a.reminderDate).getTime()).map((reminder) => (
              <tr key={reminder.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                <td className="p-4 font-medium text-slate-900 dark:text-slate-200">{reminder.customerName}</td>
                <td className="p-4 text-sm text-slate-600 dark:text-slate-400">{new Date(reminder.reminderDate).toLocaleDateString()}</td>
                <td className="p-4 text-sm text-slate-800 dark:text-slate-300 truncate max-w-xs">{reminder.message}</td>
                <td className="p-4 text-center">{getStatusBadge(reminder.status)}</td>
                <td className="p-4 text-center">
                  <div className="flex justify-center items-center space-x-1">
                     {reminder.status === 'Scheduled' && (
                        <Tooltip text="Mark as Sent" position="top">
                            <button onClick={() => handleUpdateStatus(reminder, 'Sent')} className="text-green-500 hover:text-green-700 p-1">
                                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.105 6.105a.75.75 0 01.954-.236l5.25 2.5a.75.75 0 010 1.262l-5.25 2.5a.75.75 0 01-1.19-.526v-1.332a.75.75 0 01.21-.524l2.06-2.576-2.06-2.576a.75.75 0 01-.21-.524V6.341a.75.75 0 01.236-.236zM12.105 6.105a.75.75 0 01.954-.236l5.25 2.5a.75.75 0 010 1.262l-5.25 2.5a.75.75 0 01-1.19-.526V9.417a.75.75 0 01.21-.524l2.06-2.576-2.06-2.576a.75.75 0 01-.21-.524V6.341a.75.75 0 01.236-.236z" /></svg></Icon>
                            </button>
                        </Tooltip>
                     )}
                    <Tooltip text="Edit" position="top">
                        <button onClick={() => handleEdit(reminder)} className="text-blue-500 hover:text-blue-700 p-1">
                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></Icon>
                        </button>
                    </Tooltip>
                    <Tooltip text="Delete" position="top">
                        <button onClick={() => handleDeleteClick(reminder)} className="text-red-500 hover:text-red-700 p-1">
                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></Icon>
                        </button>
                    </Tooltip>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  );

  return (
    <>
      <ManagementPageLayout
        title={t('reminders')}
        description="Schedule and manage reminders for customers."
        formTitle={editingReminder ? 'Edit Reminder' : 'Add New Reminder'}
        formNode={formNode}
        listTitle="All Reminders"
        listNode={listNode}
        saveStatus={saveStatus}
        isEditing={!!editingReminder}
        onFormSubmit={handleSubmit}
        onCancelEdit={handleCancelEdit}
      />
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={
          <p>
            Are you sure you want to delete this reminder for "<strong>{reminderToDelete?.customerName}</strong>"?
          </p>
        }
      />
    </>
  );
};

export default Reminders;