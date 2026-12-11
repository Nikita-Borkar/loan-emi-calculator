import { describe, expect, it } from 'vitest';
import {
  calculateEmi,
  generateYearlySchedule,
  toMonths,
} from '../utils/emi';
import {
  validateAmount,
  validateLoanInputs,
  validateRate,
  validateTenure,
} from '../utils/validation';

describe('EMI financial calculations', () => {
  it('computes accurate monthly EMI and total interest for a standard loan', () => {
    const result = calculateEmi({
      amount: 500000,
      annualRate: 11.5,
      tenureValue: 3,
      tenureUnit: 'years',
    });

    expect(result).not.toBeNull();
    expect(result.months).toBe(36);
    expect(result.monthlyEmi).toBe(16488);
    expect(result.totalPayable).toBe(result.principal + result.totalInterest);
    expect(result.totalInterest).toBe(93568);
  });

  it('handles 0% interest rate without division by zero', () => {
    const result = calculateEmi({
      amount: 120000,
      annualRate: 0,
      tenureValue: 12,
      tenureUnit: 'months',
    });

    expect(result).not.toBeNull();
    expect(result.monthlyEmi).toBe(10000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayable).toBe(120000);
    expect(result.interestPercent).toBe(0);
  });

  it('converts years and months consistently', () => {
    expect(toMonths(5, 'years')).toBe(60);
    expect(toMonths(1.5, 'years')).toBe(18);
    expect(toMonths(18, 'months')).toBe(18);
  });

  it('generates a yearly amortization schedule ending at zero balance', () => {
    const schedule = generateYearlySchedule({
      amount: 1000000,
      annualRate: 9.2,
      tenureValue: 5,
      tenureUnit: 'years',
    });

    expect(schedule).toHaveLength(5);
    expect(schedule[0].year).toBe(1);
    expect(schedule[4].year).toBe(5);
    expect(schedule[4].closingBalance).toBe(0);
    // Early years carry higher interest than later years
    expect(schedule[0].interestPaid).toBeGreaterThan(schedule[4].interestPaid);
  });
});

describe('Input validation rules', () => {
  it('validates loan amount bounds and non-numeric values', () => {
    expect(validateAmount('')).toMatch(/required/i);
    expect(validateAmount('abc')).toMatch(/valid numeric/i);
    expect(validateAmount('-5000')).toMatch(/greater than zero/i);
    expect(validateAmount('500')).toMatch(/between/i);
    expect(validateAmount('500000')).toBe('');
  });

  it('validates interest rate bounds', () => {
    expect(validateRate('')).toMatch(/required/i);
    expect(validateRate('-1')).toMatch(/between 0% and 50%/i);
    expect(validateRate('55')).toMatch(/between 0% and 50%/i);
    expect(validateRate('0')).toBe('');
    expect(validateRate('8.5')).toBe('');
  });

  it('validates tenure in both years and months', () => {
    expect(validateTenure('', 'years')).toMatch(/required/i);
    expect(validateTenure('0', 'years')).toMatch(/greater than zero/i);
    expect(validateTenure('45', 'years')).toMatch(/between 1 and 40 years/i);
    expect(validateTenure('1.5', 'years')).toBe('');
    expect(validateTenure('1.33', 'years')).toMatch(/half years/i);
    expect(validateTenure('12.5', 'months')).toMatch(/whole number/i);
    expect(validateTenure('36', 'months')).toBe('');
  });

  it('returns combined validation status', () => {
    const valid = validateLoanInputs({
      amount: '500000',
      rate: '11.5',
      tenure: '3',
      tenureUnit: 'years',
    });
    expect(valid.isValid).toBe(true);

    const invalid = validateLoanInputs({
      amount: '100',
      rate: '75',
      tenure: '',
      tenureUnit: 'years',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.amount).toBeTruthy();
    expect(invalid.errors.rate).toBeTruthy();
    expect(invalid.errors.tenure).toBeTruthy();
  });
});
