import { DEFAULT_LIMITS, formatCurrency } from './emi';

function parseFiniteNumber(rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { empty: true, value: NaN };
  }
  const normalized = String(rawValue).replace(/,/g, '').trim();
  if (normalized === '') {
    return { empty: true, value: NaN };
  }
  const parsed = Number(normalized);
  return { empty: false, value: parsed };
}

export function validateAmount(rawValue, limits = DEFAULT_LIMITS.amount) {
  const { empty, value } = parseFiniteNumber(rawValue);
  if (empty) return 'Loan amount is required.';
  if (!Number.isFinite(value)) return 'Enter a valid numeric loan amount.';
  if (value <= 0) return 'Loan amount must be greater than zero.';
  if (value < limits.min || value > limits.max) {
    return `Enter an amount between ${formatCurrency(limits.min)} and ${formatCurrency(limits.max)}.`;
  }
  return '';
}

export function validateRate(rawValue, limits = DEFAULT_LIMITS.rate) {
  const { empty, value } = parseFiniteNumber(rawValue);
  if (empty) return 'Interest rate is required.';
  if (!Number.isFinite(value)) return 'Enter a valid numeric interest rate.';
  if (value < limits.min || value > limits.max) {
    return `Interest rate must be between ${limits.min}% and ${limits.max}% p.a.`;
  }
  return '';
}

export function validateTenure(rawValue, tenureUnit = 'years', limits = DEFAULT_LIMITS) {
  const { empty, value } = parseFiniteNumber(rawValue);
  if (empty) return 'Loan tenure is required.';
  if (!Number.isFinite(value)) return 'Enter a valid numeric tenure.';
  if (value <= 0) return 'Tenure must be greater than zero.';

  if (tenureUnit === 'years') {
    const { min, max } = limits.tenureYears;
    if (value < min || value > max) {
      return `Tenure must be between ${min} and ${max} years (switch to Months for shorter terms).`;
    }
    const months = Number((value * 12).toFixed(6));
    if (!Number.isInteger(months)) {
      return 'Use whole or half years (e.g., 1.5), or switch to Months.';
    }
    return '';
  }

  const { min, max } = limits.tenureMonths;
  if (value < min || value > max) {
    return `Tenure must be between ${min} and ${max} months.`;
  }
  if (!Number.isInteger(value)) {
    return 'Tenure in months must be a whole number.';
  }
  return '';
}

/**
 * Validate all three calculator inputs at once and return field-level errors
 * plus an overall validity flag.
 */
export function validateLoanInputs(
  { amount, rate, tenure, tenureUnit = 'years' },
  limits = DEFAULT_LIMITS
) {
  const errors = {
    amount: validateAmount(amount, limits.amount),
    rate: validateRate(rate, limits.rate),
    tenure: validateTenure(tenure, tenureUnit, limits),
  };

  const isValid = !errors.amount && !errors.rate && !errors.tenure;
  return { isValid, errors };
}
