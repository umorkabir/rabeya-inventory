/**
 * EXAMPLE UNIT TEST FILE
 * 
 * This file demonstrates how to write unit tests for utility functions.
 * To run these tests, a test runner like Jest needs to be configured for the project.
 * The functions `describe`, `it`, and `expect` are typically provided globally by Jest.
 */
import { formatCurrency } from '../../utils/formatting';
import { Settings } from '../../types';

// Mock settings for testing purposes
const mockSettingsBefore: Partial<Settings> = { currencySymbol: '$', currencyPosition: 'before' };
const mockSettingsAfter: Partial<Settings> = { currencySymbol: '€', currencyPosition: 'after' };

// These functions are globals provided by a test runner like Jest.
// We declare them here for TypeScript to recognize them.
declare const describe: any;
declare const it: any;
declare const expect: any;

describe('formatCurrency Utility', () => {
  it('should format currency with the symbol before the amount', () => {
    expect(formatCurrency(123.45, mockSettingsBefore as Settings)).toBe('$123.45');
  });

  it('should format currency with the symbol after the amount', () => {
    expect(formatCurrency(99.9, mockSettingsAfter as Settings)).toBe('99.90€');
  });

  it('should correctly handle zero', () => {
    expect(formatCurrency(0, mockSettingsBefore as Settings)).toBe('$0.00');
  });

  it('should round to two decimal places correctly', () => {
    expect(formatCurrency(10.129, mockSettingsAfter as Settings)).toBe('10.13€');
    expect(formatCurrency(5.555, mockSettingsBefore as Settings)).toBe('$5.56');
  });

  it('should handle integer values', () => {
    expect(formatCurrency(200, mockSettingsBefore as Settings)).toBe('$200.00');
  });
});