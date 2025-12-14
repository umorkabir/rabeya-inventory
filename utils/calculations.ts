import { Customer, Sale, SaleReturn, CustomerPayment } from '../types';

export const calculateCustomerDue = (
    customer: Customer,
    allSales: Sale[],
    allSaleReturns: SaleReturn[],
    allCustomerPayments: CustomerPayment[]
): number => {
    if (!customer) return 0;

    const customerSales = allSales.filter(s => s.customerId === customer.id && s.status === 'Completed');
    
    const totalPurchased = customerSales.reduce((sum, s) => sum + s.amount, 0);
    const totalPaidViaSales = customerSales.reduce((sum, s) => sum + s.totalPaid, 0);
    
    const totalReturned = allSaleReturns
        .filter(r => r.customerId === customer.id)
        .reduce((sum, r) => sum + r.refundAmount, 0);
        
    const totalSpecificPayments = allCustomerPayments
        .filter(p => p.customerId === customer.id)
        .reduce((sum, p) => sum + p.amount, 0);

    const dueAmount = customer.openingBalance + totalPurchased - totalPaidViaSales - totalReturned - totalSpecificPayments;

    return dueAmount;
};
