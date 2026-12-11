export const DEFAULT_LIMITS = {
  amount: { min: 1000, max: 100000000, step: 5000 },
  rate: { min: 0, max: 50, step: 0.1 },
  tenureYears: { min: 1, max: 40, step: 1 },
  tenureMonths: { min: 1, max: 480, step: 1 },
};

export const LOAN_PRESETS = [
  {
    id: 'personal',
    label: 'Personal Loan',
    amount: 500000,
    rate: 11.5,
    tenure: 3,
    tenureUnit: 'years',
  },
  {
    id: 'car',
    label: 'Car Loan',
    amount: 1000000,
    rate: 9.2,
    tenure: 5,
    tenureUnit: 'years',
  },
  {
    id: 'home',
    label: 'Home Loan',
    amount: 5000000,
    rate: 8.5,
    tenure: 20,
    tenureUnit: 'years',
  },
];

/**
 * Convert tenure value and unit into an integer number of months.
 */
export function toMonths(tenureValue, tenureUnit = 'years') {
  const numeric = Number(tenureValue);
  if (!Number.isFinite(numeric)) return 0;
  return tenureUnit === 'years' ? Math.round(numeric * 12) : Math.round(numeric);
}

/**
 * Calculate monthly EMI, total interest, and total payable using the
 * standard reducing-balance formula. Handles 0% interest explicitly to
 * avoid division by zero.
 */
export function calculateEmi({ amount, annualRate, tenureValue, tenureUnit = 'years' }) {
  const principal = Number(amount);
  const rate = Number(annualRate);
  const months = toMonths(tenureValue, tenureUnit);

  if (!Number.isFinite(principal) || !Number.isFinite(rate) || months < 1 || principal <= 0 || rate < 0) {
    return null;
  }

  const monthlyRate = rate / 12 / 100;
  let rawEmi;

  if (monthlyRate === 0) {
    rawEmi = principal / months;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, months);
    rawEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const monthlyEmi = Math.round(rawEmi);
  const totalPayable = Math.round(rawEmi * months);
  // Derive totalInterest from rounded totalPayable so principal + interest === totalPayable
  const totalInterest = Math.max(0, totalPayable - Math.round(principal));

  const principalPercent = totalPayable > 0 ? (principal / totalPayable) * 100 : 100;
  const interestPercent = totalPayable > 0 ? 100 - principalPercent : 0;

  return {
    principal: Math.round(principal),
    annualRate: rate,
    months,
    rawEmi,
    monthlyEmi,
    totalInterest,
    totalPayable,
    principalPercent,
    interestPercent,
  };
}

/**
 * Build a year-by-year repayment schedule summarizing principal paid,
 * interest paid, and closing balance for each year of the loan.
 */
export function generateYearlySchedule({ amount, annualRate, tenureValue, tenureUnit = 'years' }) {
  const summary = calculateEmi({ amount, annualRate, tenureValue, tenureUnit });
  if (!summary) return [];

  const { months, rawEmi } = summary;
  const monthlyRate = Number(annualRate) / 12 / 100;

  let balance = Number(amount);
  const years = [];
  let currentYear = 1;
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let month = 1; month <= months; month += 1) {
    const interestForMonth = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const isLastMonth = month === months;
    const principalForMonth = isLastMonth
      ? balance
      : Math.min(balance, rawEmi - interestForMonth);

    balance = Math.max(0, balance - principalForMonth);
    yearPrincipal += principalForMonth;
    yearInterest += interestForMonth;

    if (month % 12 === 0 || isLastMonth) {
      years.push({
        year: currentYear,
        principalPaid: Math.round(yearPrincipal),
        interestPaid: Math.round(yearInterest),
        totalPaid: Math.round(yearPrincipal + yearInterest),
        closingBalance: Math.round(balance),
      });
      currentYear += 1;
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  return years;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatCurrency(value) {
  if (!Number.isFinite(value)) return '—';
  return inrFormatter.format(value);
}

export function formatIndianNumber(value) {
  if (!Number.isFinite(value)) return '';
  return numberFormatter.format(value);
}

/**
 * Return a compact human-readable Indian scale hint (e.g., "₹5.00 Lakhs").
 */
export function formatCompactInrHint(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Crore`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} Lakhs`;
  }
  if (num >= 1000) {
    return `₹${(num / 1000).toFixed(1)}K`;
  }
  return formatCurrency(num);
}
