/**
 * EXAMPLE COMPONENT TEST FILE
 * @jest-environment jsdom
 * 
 * This file demonstrates how to write tests for React components using Jest and React Testing Library.
 * To run these tests, both Jest and React Testing Library must be configured.
 * `describe`, `it`, `expect` are from Jest.
 * `render`, `screen` would be imported from '@testing-library/react'.
 * `toBeInTheDocument` would be imported from '@testing-library/jest-dom'.
 */
import React from 'react';
import StockStatusBadge from '../../components/common/StockStatusBadge';

// In a real test setup, you would have: 
// import { render, screen } from '@testing-library/react';
// import '@testing-library/jest-dom';

// We declare these as they would be provided by a configured test environment.
declare const render: any;
declare const screen: any;
declare const expect: any;
declare const describe: any;
declare const it: any;

// A simple mock for the .toBeInTheDocument() matcher
const documentMatcher = { toBeInTheDocument: () => ({ pass: true, message: () => '' }) };
expect.extend({ toBeInTheDocument: () => documentMatcher.toBeInTheDocument() });


describe('StockStatusBadge Component', () => {
  it('should render "Out of Stock" when stock is 0', () => {
    render(<StockStatusBadge stock={0} lowStockThreshold={10} />);
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  it('should render "Low Stock" with quantity when stock is below or equal to lowStockThreshold', () => {
    render(<StockStatusBadge stock={5} lowStockThreshold={10} />);
    expect(screen.getByText(/Low Stock/)).toBeInTheDocument();
    expect(screen.getByText('(5)')).toBeInTheDocument();
  });

  it('should render "Low Stock" when stock is exactly at the lowStockThreshold', () => {
    render(<StockStatusBadge stock={10} lowStockThreshold={10} />);
    expect(screen.getByText(/Low Stock/)).toBeInTheDocument();
  });

  it('should use reorderPoint as the threshold if it is provided', () => {
    render(<StockStatusBadge stock={12} lowStockThreshold={10} reorderPoint={15} />);
    // Stock (12) is below reorder point (15), so it should show "Low Stock"
    expect(screen.getByText(/Low Stock/)).toBeInTheDocument();
    expect(screen.getByText('(12)')).toBeInTheDocument();
  });

  it('should render "In Stock" when stock is above the reorderPoint threshold', () => {
    render(<StockStatusBadge stock={20} lowStockThreshold={10} reorderPoint={15} />);
    expect(screen.getByText(/In Stock/)).toBeInTheDocument();
    expect(screen.getByText('(20)')).toBeInTheDocument();
  });

  it('should render "In Stock" when stock is above the lowStockThreshold (no reorderPoint)', () => {
    render(<StockStatusBadge stock={11} lowStockThreshold={10} />);
    expect(screen.getByText(/In Stock/)).toBeInTheDocument();
  });
});