import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_LIMITS,
  LOAN_PRESETS,
  calculateEmi,
  formatCompactInrHint,
  formatCurrency,
  generateYearlySchedule,
} from '../utils/emi';
import { validateLoanInputs } from '../utils/validation';
import { DonutChart } from './DonutChart';
import { InputField } from './InputField';
import { ScheduleTable } from './ScheduleTable';

const AMOUNT_SLIDER_MAX = 10000000; // ₹1 Crore smooth slider range; input accepts up to ₹10 Crore
const RATE_SLIDER_MAX = 30; // 30% p.a. slider range; input accepts up to 50%

function stripCommas(val) {
  return String(val).replace(/,/g, '').trim();
}

/**
 * Self-contained, prop-configurable Loan EMI Calculator component.
 * Validates amount, interest rate, and tenure in real time and outputs
 * monthly EMI, total interest, total payable, and yearly schedule.
 */
export function EmiCalculator({
  defaultAmount = 500000,
  defaultRate = 11.5,
  defaultTenure = 3,
  defaultTenureUnit = 'years',
  limits = DEFAULT_LIMITS,
  onCalculate,
}) {
  const [amount, setAmount] = useState(String(defaultAmount));
  const [rate, setRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenure));
  const [tenureUnit, setTenureUnit] = useState(defaultTenureUnit);
  const [activePreset, setActivePreset] = useState('personal');
  const [showSchedule, setShowSchedule] = useState(false);

  const parsedAmount = Number(stripCommas(amount));
  const parsedRate = Number(stripCommas(rate));
  const parsedTenure = Number(stripCommas(tenure));

  const validation = useMemo(
    () =>
      validateLoanInputs(
        { amount, rate, tenure, tenureUnit },
        limits
      ),
    [amount, rate, tenure, tenureUnit, limits]
  );

  const result = useMemo(() => {
    if (!validation.isValid) return null;
    return calculateEmi({
      amount: parsedAmount,
      annualRate: parsedRate,
      tenureValue: parsedTenure,
      tenureUnit,
    });
  }, [validation.isValid, parsedAmount, parsedRate, parsedTenure, tenureUnit]);

  const schedule = useMemo(() => {
    if (!result || !showSchedule) return [];
    return generateYearlySchedule({
      amount: parsedAmount,
      annualRate: parsedRate,
      tenureValue: parsedTenure,
      tenureUnit,
    });
  }, [result, showSchedule, parsedAmount, parsedRate, parsedTenure, tenureUnit]);

  useEffect(() => {
    if (typeof onCalculate === 'function') {
      onCalculate(result, validation);
    }
  }, [result, validation, onCalculate]);

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    setActivePreset(null);

    if (Number.isFinite(parsedTenure) && parsedTenure > 0) {
      if (nextUnit === 'months') {
        const converted = Math.min(
          limits.tenureMonths.max,
          Math.max(limits.tenureMonths.min, Math.round(parsedTenure * 12))
        );
        setTenure(String(converted));
      } else {
        const convertedYears = parsedTenure / 12;
        const formatted = Number.isInteger(convertedYears)
          ? String(convertedYears)
          : String(Number(convertedYears.toFixed(1)));
        setTenure(formatted);
      }
    }
    setTenureUnit(nextUnit);
  };

  const applyPreset = (preset) => {
    setAmount(String(preset.amount));
    setRate(String(preset.rate));
    setTenure(String(preset.tenure));
    setTenureUnit(preset.tenureUnit);
    setActivePreset(preset.id);
  };

  const handleReset = () => {
    setAmount(String(defaultAmount));
    setRate(String(defaultRate));
    setTenure(String(defaultTenure));
    setTenureUnit(defaultTenureUnit);
    setActivePreset('personal');
    setShowSchedule(false);
  };

  const amountHint = useMemo(() => {
    if (validation.errors.amount) return '';
    return formatCompactInrHint(parsedAmount);
  }, [validation.errors.amount, parsedAmount]);

  const rateHint = useMemo(() => {
    if (validation.errors.rate) return '';
    if (parsedRate === 0) return '0% interest-free loan (EMI = Principal ÷ Months)';
    return `${(parsedRate / 12).toFixed(2)}% effective monthly rate`;
  }, [validation.errors.rate, parsedRate]);

  const tenureHint = useMemo(() => {
    if (validation.errors.tenure || !result) return '';
    if (tenureUnit === 'years') {
      return `${result.months} monthly installments`;
    }
    const years = result.months / 12;
    return years >= 1
      ? `${years % 1 === 0 ? years : years.toFixed(1)} years total`
      : `${result.months} month${result.months > 1 ? 's' : ''} total`;
  }, [validation.errors.tenure, result, tenureUnit]);

  const tenureLimits =
    tenureUnit === 'years' ? limits.tenureYears : limits.tenureMonths;

  return (
    <section className="emi-card" aria-label="Loan EMI Calculator">
      {/* Top Toolbar: Presets + Reset */}
      <div className="emi-toolbar">
        <div className="preset-group" role="group" aria-label="Loan presets">
          <span className="preset-label">Quick Presets:</span>
          {LOAN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`preset-pill ${activePreset === preset.id ? 'preset-pill--active' : ''}`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="reset-btn"
          title="Reset inputs to defaults"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Main Two-Column Grid */}
      <div className="emi-grid">
        {/* Left Column: Validated Inputs */}
        <div className="emi-inputs">
          <InputField
            id="loan-amount"
            label="Loan Amount"
            value={amount}
            onChange={(val) => {
              setActivePreset(null);
              setAmount(val);
            }}
            onSliderChange={(val) => {
              setActivePreset(null);
              setAmount(val);
            }}
            error={validation.errors.amount}
            min={limits.amount.min}
            max={limits.amount.max}
            sliderMax={AMOUNT_SLIDER_MAX}
            step={limits.amount.step}
            prefix="₹"
            hint={amountHint}
            minLabel="₹1K"
            maxLabel="₹1 Cr+"
            placeholder="e.g. 500000"
          />

          <InputField
            id="interest-rate"
            label="Interest Rate (p.a.)"
            value={rate}
            onChange={(val) => {
              setActivePreset(null);
              setRate(val);
            }}
            onSliderChange={(val) => {
              setActivePreset(null);
              setRate(val);
            }}
            error={validation.errors.rate}
            min={limits.rate.min}
            max={limits.rate.max}
            sliderMax={RATE_SLIDER_MAX}
            step={limits.rate.step}
            suffix="% p.a."
            hint={rateHint}
            minLabel="0%"
            maxLabel="30%+"
            placeholder="e.g. 11.5"
          />

          <InputField
            id="loan-tenure"
            label="Loan Tenure"
            value={tenure}
            onChange={(val) => {
              setActivePreset(null);
              setTenure(val);
            }}
            onSliderChange={(val) => {
              setActivePreset(null);
              setTenure(val);
            }}
            error={validation.errors.tenure}
            min={tenureLimits.min}
            max={tenureLimits.max}
            step={tenureLimits.step}
            suffix={tenureUnit === 'years' ? 'Yrs' : 'Mos'}
            hint={tenureHint}
            minLabel={tenureUnit === 'years' ? '1 Yr' : '1 Mo'}
            maxLabel={tenureUnit === 'years' ? '40 Yrs' : '480 Mos'}
            placeholder={tenureUnit === 'years' ? 'e.g. 3' : 'e.g. 36'}
            headerAction={
              <div className="unit-toggle" role="group" aria-label="Tenure unit">
                <button
                  type="button"
                  onClick={() => handleTenureUnitChange('years')}
                  className={`unit-btn ${tenureUnit === 'years' ? 'unit-btn--active' : ''}`}
                  aria-pressed={tenureUnit === 'years'}
                >
                  Yr
                </button>
                <button
                  type="button"
                  onClick={() => handleTenureUnitChange('months')}
                  className={`unit-btn ${tenureUnit === 'months' ? 'unit-btn--active' : ''}`}
                  aria-pressed={tenureUnit === 'months'}
                >
                  Mo
                </button>
              </div>
            }
          />

          <div className="trust-note">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>
              Calculated using the standard reducing-balance EMI formula. Instant, client-side & private.
            </span>
          </div>
        </div>

        {/* Right Column: Outputs & Visual Breakdown */}
        <div className="emi-results" aria-live="polite">
          {/* Primary EMI Hero Output */}
          <div className={`emi-hero ${!validation.isValid ? 'emi-hero--invalid' : ''}`}>
            <div className="emi-hero-top">
              <span className="emi-hero-label">Monthly EMI</span>
              {result && (
                <span className="emi-badge">
                  <CalendarClock size={14} aria-hidden="true" />
                  {result.months} months
                </span>
              )}
            </div>

            <div className="emi-hero-amount" data-testid="monthly-emi-output">
              {result ? formatCurrency(result.monthlyEmi) : '—'}
              {result && <span className="emi-per-month">/ month</span>}
            </div>

            {!validation.isValid && (
              <p className="emi-invalid-note">
                Fix the highlighted input{Object.values(validation.errors).filter(Boolean).length > 1 ? 's' : ''} to view your EMI breakdown.
              </p>
            )}
          </div>

          {/* Donut Visualization */}
          <div className="chart-panel">
            <DonutChart
              principalPercent={result?.principalPercent}
              interestPercent={result?.interestPercent}
              totalPayable={result?.totalPayable ?? null}
              isValid={Boolean(result)}
            />

            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-dot legend-dot--principal" />
                <div className="legend-text">
                  <span className="legend-name">Principal</span>
                  <span className="legend-pct">
                    {result ? `${result.principalPercent.toFixed(1)}%` : '—'}
                  </span>
                </div>
              </div>
              <div className="legend-item">
                <span className="legend-dot legend-dot--interest" />
                <div className="legend-text">
                  <span className="legend-name">Total Interest</span>
                  <span className="legend-pct">
                    {result ? `${result.interestPercent.toFixed(1)}%` : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Metric Breakdown Cards */}
          <div className="metrics-grid">
            <div className="metric-tile">
              <span className="metric-label">Principal Amount</span>
              <strong className="metric-value" data-testid="principal-output">
                {result ? formatCurrency(result.principal) : '—'}
              </strong>
            </div>

            <div className="metric-tile metric-tile--interest">
              <span className="metric-label">Total Interest</span>
              <strong className="metric-value" data-testid="total-interest-output">
                {result ? formatCurrency(result.totalInterest) : '—'}
              </strong>
            </div>

            <div className="metric-tile metric-tile--total">
              <span className="metric-label">Total Payable</span>
              <strong className="metric-value" data-testid="total-payable-output">
                {result ? formatCurrency(result.totalPayable) : '—'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Amortization Schedule */}
      <div className="schedule-footer">
        <button
          type="button"
          className="schedule-toggle"
          onClick={() => setShowSchedule((prev) => !prev)}
          disabled={!result}
          aria-expanded={showSchedule && Boolean(result)}
          aria-controls="yearly-amortization-schedule"
        >
          <IndianRupee size={16} aria-hidden="true" />
          <span>
            {showSchedule ? 'Hide' : 'View'} Yearly Repayment Schedule
          </span>
          {showSchedule ? (
            <ChevronUp size={16} aria-hidden="true" />
          ) : (
            <ChevronDown size={16} aria-hidden="true" />
          )}
        </button>

        {showSchedule && result && (
          <div id="yearly-amortization-schedule">
            <ScheduleTable rows={schedule} />
          </div>
        )}
      </div>
    </section>
  );
}
