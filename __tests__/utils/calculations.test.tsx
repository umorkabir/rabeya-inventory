/**
 * EXAMPLE UNIT TEST FILE for business logic.
 */
import { calculateCustomerDue } from '../../utils/calculations';
import { Customer, Sale, SaleReturn, CustomerPayment } from '../../types';

// Mock data for testing
const mockCustomer: Customer = {
    id: 'cust-1',
    name: 'Test Customer',
    openingBalance: 50, // Starts with 50 due
    phone: '', email: '', address: '', businessName: '', taxNumber: '', groupId: '', payTerm: '', joinDate: '', creditLimit: 0, loyaltyPoints: 0
};

const mockSales: Sale[] = [
    { id: 'sale-1', customerId: 'cust-1', amount: 100, totalPaid: 80, /* other fields */ } as Sale,
    { id: 'sale-2', customerId: 'cust-1', amount: 200, totalPaid: 200, /* other fields */ } as Sale,
    { id: 'sale-3', customerId: 'cust-2', amount: 500, totalPaid: 500, /* other fields */ } as Sale, // Should be ignored
];

const mockReturns: SaleReturn[] = [
    { id: 'ret-1', customerId: 'cust-1', refundAmount: 10, /* other fields */ } as SaleReturn,
];

const mockPayments: CustomerPayment[] = [
    { id: 'pay-1', customerId: 'cust-1', amount: 30, /* other fields */ } as CustomerPayment,
];

// Jest globals declaration for TypeScript
declare const describe: any;
declare const it: any;
declare const expect: any;

describe('calculateCustomerDue Utility', () => {

  it('should return opening balance if there are no transactions', () => {
    const due = calculateCustomerDue(mockCustomer, [], [], []);
    expect(due).toBe(50);
  });

  it('should calculate due correctly with sales, returns, and payments', () => {
    // Calculation:
    // Opening Balance: 50
    // Sale 1: +100 (amount) - 80 (paid) = +20
    // Sale 2: +200 (amount) - 200 (paid) = +0
    // Return 1: -10 (refundAmount)
    // Payment 1: -30 (amount)
    // Total Due: 50 + 20 + 0 - 10 - 30 = 30
    const due = calculateCustomerDue(mockCustomer, mockSales, mockReturns, mockPayments);
    expect(due).toBe(30);
  });

  it('should handle customers with no opening balance', () => {
    const customerWithoutBalance = { ...mockCustomer, openingBalance: 0 };
    // Calculation:
    // Opening Balance: 0
    // Sale 1: +20
    // Sale 2: +0
    // Return 1: -10
    // Payment 1: -30
    // Total Due: 0 + 20 - 10 - 30 = -20 (credit)
    const due = calculateCustomerDue(customerWithoutBalance, mockSales, mockReturns, mockPayments);
    expect(due).toBe(-20);
  });

  it('should return 0 if customer is not found', () => {
    // @ts-ignore - testing invalid input
    const due = calculateCustomerDue(null, mockSales, mockReturns, mockPayments);
    expect(due).toBe(0);
  });
});
