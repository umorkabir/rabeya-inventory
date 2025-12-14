import React, { useContext, useState } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import { useLocalization } from '../../../context/LocalizationContext';
import Icon from '../../../components/Icon';
import { Invoice } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { formatCurrency } from '../../../utils/formatting';
import CreateInvoiceModal from './CreateInvoiceModal';

const ManageInvoices: React.FC = () => {
    const { invoices } = useContext(DataContext);
    const { settings } = useSettings();
    const { t } = useLocalization();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const getStatusBadge = (status: Invoice['status']) => {
        const styles = {
            Draft: 'bg-slate-100 text-slate-600',
            Sent: 'bg-blue-100 text-blue-600',
            Paid: 'bg-green-100 text-green-600',
            Partial: 'bg-yellow-100 text-yellow-600',
            Overdue: 'bg-red-100 text-red-600',
        };
        return <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
    };

    return (
        <>
            <div className="space-y-4 animate-fade-in-up">
                <div className="flex justify-end">
                    <button onClick={() => setIsCreateModalOpen(true)} className="btn btn-primary">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                        {t('create_invoice')}
                    </button>
                </div>
                <Card className="p-0">
                    <div className="overflow-x-auto">
                        <table>
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Client Name</th>
                                    <th>Invoice Date</th>
                                    <th>Due Date</th>
                                    <th className="text-right">Total</th>
                                    <th className="text-center">Status</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map(invoice => (
                                    <tr key={invoice.id}>
                                        <td className="font-mono">{invoice.invoiceNumber}</td>
                                        <td className="font-semibold">{invoice.clientName}</td>
                                        <td>{new Date(invoice.invoiceDate).toLocaleDateString()}</td>
                                        <td>{new Date(invoice.dueDate).toLocaleDateString()}</td>
                                        <td className="text-right font-medium">{formatCurrency(invoice.total, settings)}</td>
                                        <td className="text-center">{getStatusBadge(invoice.status)}</td>
                                        <td>
                                            <div className="flex justify-center items-center">
                                                <button className="btn btn-ghost !text-sm">View</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <CreateInvoiceModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </>
    );
};

export default ManageInvoices;