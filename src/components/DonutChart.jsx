import React from 'react';
import { formatCurrency } from '../utils/emi';

/**
 * Lightweight SVG donut chart visualizing Principal vs Total Interest share.
 */
export function DonutChart({
  principalPercent = 0,
  interestPercent = 0,
  totalPayable = null,
  isValid = true,
}) {
  const size = 196;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const clampedInterest = isValid ? Math.min(100, Math.max(0, interestPercent)) : 0;
  const clampedPrincipal = isValid ? Math.min(100, Math.max(0, principalPercent)) : 0;

  const interestLength = (clampedInterest / 100) * circumference;
  const principalLength = (clampedPrincipal / 100) * circumference;

  return (
    <div className="donut-wrapper">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="donut-svg"
        role="img"
        aria-label={
          isValid
            ? `Loan breakdown: ${clampedPrincipal.toFixed(1)}% principal and ${clampedInterest.toFixed(1)}% interest`
            : 'Loan breakdown unavailable until inputs are valid'
        }
      >
        {/* Base track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />

        {isValid && (
          <>
            {/* Principal arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-principal)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${principalLength} ${circumference}`}
              strokeDashoffset={0}
              strokeLinecap="butt"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              className="donut-segment"
            />
            {/* Interest arc */}
            {clampedInterest > 0 && (
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--color-interest)"
                strokeWidth={strokeWidth}
                strokeDasharray={`${interestLength} ${circumference}`}
                strokeDashoffset={-principalLength}
                strokeLinecap="butt"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                className="donut-segment"
              />
            )}
          </>
        )}
      </svg>

      <div className="donut-center">
        <span className="donut-center-label">Total Payable</span>
        <strong className="donut-center-value">
          {isValid && totalPayable !== null ? formatCurrency(totalPayable) : '—'}
        </strong>
        {isValid && (
          <span className="donut-center-sub">
            {clampedInterest.toFixed(1)}% interest
          </span>
        )}
      </div>
    </div>
  );
}
