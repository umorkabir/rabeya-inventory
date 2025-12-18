import React, { useContext, useMemo, useState, useRef, useEffect } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { Page, Sale } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import SaleEditModal from '../../components/sales/SaleEditModal';
import Icon from '../../components/Icon';
import { useNotification } from '../../context/NotificationContext';
import ActionDropdown from '../../components/common/ActionDropdown';

interface AllSalesProps {
  setCurrentPage: (page: Page) => void;
}

const AllSales: React.FC<AllSalesProps> = ({ setCurrentPage }) => {
    const { sales, setLastSale, stores, customers, customFieldDefinitions } = useContext(DataContext);
    const { settings } = useSettings();
    const { addNotification } = useNotification();
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

    const filteredSales = useMemo(() => {
        return sales.map(sale => {
            const customer = customers.find(c => c.id === sale.customerId);
            return {
                ...sale,
                contactNumber: customer?.phone || 'N/A',
                location: stores.find(s => s.id === sale.storeId)?.name || 'N/A',
                sellDue: sale.amount - sale.totalPaid,
                totalItems: sale.products.reduce((sum, p) => sum + p.quantity, 0),
            };
        }).filter(sale =>
            sale.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sale.customerName.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [sales, searchTerm, customers, stores]);

    const totals = useMemo(() => {
        const summary = filteredSales.reduce((acc, sale) => {
            acc.totalAmount += sale.amount;
            acc.totalPaid += sale.totalPaid;
            acc.sellDue += sale.sellDue;
            
            acc.paymentStatus[sale.paymentStatus] = (acc.paymentStatus[sale.paymentStatus] || 0) + 1;
            acc.paymentMethod[sale.paymentMethod] = (acc.paymentMethod[sale.paymentMethod] || 0) + 1;
            
            return acc;
        }, { 
            totalAmount: 0, 
            totalPaid: 0, 
            sellDue: 0, 
            paymentStatus: {} as Record<string, number>,
            paymentMethod: {} as Record<string, number>,
        });
        return summary;
    }, [filteredSales]);

    const handlePrintReceipt = (sale: Sale) => {
        setLastSale(sale);
        setCurrentPage('print_receipt');
    };

    const handleEditClick = (sale: Sale) => {
        setSelectedSale(sale);
        setIsEditModalOpen(true);
    };

    const handlePrint = () => {
        window.print();
    };
    
    const getStatusBadge = (status: Sale['paymentStatus']) => {
        const styles = {
          Paid: 'bg-green-500 text-white',
          Partial: 'bg-yellow-500 text-white',
          Due: 'bg-red-500 text-white',
        };
        return <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-md ${styles[status]}`}>{status}</span>;
    }

    return (
    <>
      <div className="space-y-4">
        <header className="flex items-center justify-between no-print">
            <h1 className="text-2xl font-semibold text-text-primary">List POS</h1>
            <button onClick={() => setCurrentPage('sales_pos')} className="btn btn-primary">
                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                <span>Add</span>
            </button>
        </header>
        
        <Card className="no-print">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <label htmlFor="show-entries" className="text-sm">Show</label>
                    <select id="show-entries" className="form-select !w-20 !py-1">
                        <option>25</option>
                        <option>50</option>
                        <option>100</option>
                    </select>
                    <span className="text-sm">entries</span>
                </div>
                 <div className="flex items-center gap-4">
                    <div className="w-full sm:w-auto">
                        <input 
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="form-input !py-1"
                        />
                    </div>
                    <button onClick={handlePrint} className="btn btn-secondary !py-1 flex items-center gap-2">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                        <span>Print</span>
                    </button>
                </div>
            </div>
        </Card>

        <Card className="p-0">
          <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                  <thead>
                      <tr className="bg-bg-subtle">
                          <th className="p-3 font-semibold no-print w-20">Action</th>
                          <th className="p-3 font-semibold">Date</th>
                          <th className="p-3 font-semibold">Invoice No.</th>
                          <th className="p-3 font-semibold">Customer name</th>
                          <th className="p-3 font-semibold">Contact Number</th>
                          <th className="p-3 font-semibold">Location</th>
                          <th className="p-3 font-semibold">Payment Status</th>
                          <th className="p-3 font-semibold">Payment Method</th>
                          <th className="p-3 font-semibold text-right">Total amount</th>
                          <th className="p-3 font-semibold text-right">Total paid</th>
                          <th className="p-3 font-semibold text-right">Sell Due</th>
                          <th className="p-3 font-semibold text-right">Sell Return Due</th>
                          <th className="p-3 font-semibold">Shipping Status</th>
                          <th className="p-3 font-semibold text-center">Total Items</th>
                          <th className="p-3 font-semibold">Added By</th>
                      </tr>
                  </thead>
                  <tbody>
                      {filteredSales.map(sale => (
                          <tr key={sale.id} className="border-b border-border hover:bg-subtle/50">
                              <td className="p-2 no-print">
                                <ActionDropdown actions={[
                                    { label: 'View Details', onClick: () => handlePrintReceipt(sale), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6.414A2.25 2.25 0 0017.364 5L12.75 1.636A2.25 2.25 0 0011.586 1H6a2 2 0 00-2 2v2.5a.75.75 0 001.5 0V4a.5.5 0 01.5-.5h4.25a.75.75 0 01.75.75v3.5a.75.75 0 00.75.75h3.5a.75.75 0 01.75.75v6.5a.5.5 0 01-.5.5H4a.5.5 0 01-.5-.5V4z" clipRule="evenodd" /></svg> },
                                    { label: 'Edit', onClick: () => handleEditClick(sale), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
                                    { label: 'Print Receipt', onClick: () => handlePrintReceipt(sale), icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg> },
                                ]} />
                              </td>
                              <td className="p-2 whitespace-nowrap">{new Date(sale.date).toLocaleString([], { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                              <td className="p-2 font-mono">{sale.invoiceId}</td>
                              <td className="p-2">{sale.customerName}</td>
                              <td className="p-2">{sale.contactNumber}</td>
                              <td className="p-2">{sale.location}</td>
                              <td className="p-2">{getStatusBadge(sale.paymentStatus)}</td>
                              <td className="p-2">{sale.paymentMethod}</td>
                              <td className="p-2 text-right font-medium">{formatCurrency(sale.amount, settings)}</td>
                              <td className="p-2 text-right font-medium">{formatCurrency(sale.totalPaid, settings)}</td>
                              <td className="p-2 text-right font-medium text-danger">{formatCurrency(sale.sellDue, settings)}</td>
                              <td className="p-2 text-right font-medium text-danger">{formatCurrency(0, settings)}</td>
                              <td className="p-2">{sale.shippingStatus}</td>
                              <td className="p-2 text-center">{sale.totalItems}</td>
                              <td className="p-2">{sale.soldBy}</td>
                          </tr>
                      ))}
                  </tbody>
                   <tfoot className="bg-bg-subtle font-semibold">
                        <tr>
                            <td colSpan={8} className="p-3 text-right no-print"></td>
                            <td colSpan={1} className="p-3 text-right print:hidden">Total:</td>
                            <td className="p-3 text-right hidden print:table-cell" colSpan={8}>Total:</td>
                            <td className="p-3 text-right">{formatCurrency(totals.totalAmount, settings)}</td>
                            <td className="p-3 text-right">{formatCurrency(totals.totalPaid, settings)}</td>
                            <td className="p-3 text-right">{formatCurrency(totals.sellDue, settings)}</td>
                            <td colSpan={4}></td>
                        </tr>
                        <tr className="no-print">
                            <td colSpan={15} className="p-3 text-left text-xs">
                                <span className="mr-4">Paid: {totals.paymentStatus.Paid || 0}</span>
                                <span className="mr-4">Partial: {totals.paymentStatus.Partial || 0}</span>
                                <span className="mr-4">Due: {totals.paymentStatus.Due || 0}</span>
                                <span className="mr-4">|</span>
                                {Object.entries(totals.paymentMethod).map(([method, count]) => (
                                    <span key={method} className="mr-4">{method}: {count}</span>
                                ))}
                            </td>
                        </tr>
                   </tfoot>
              </table>
              {filteredSales.length === 0 && (
                  <div className="text-center py-16 text-text-secondary">
                      <p>No sales found matching your search.</p>
                  </div>
              )}
          </div>
        </Card>
      </div>
      <SaleEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        saleToEdit={selectedSale}
      />
    </>
  );
};

export default AllSales;
