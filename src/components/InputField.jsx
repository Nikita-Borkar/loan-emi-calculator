import React from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Synchronized text/numeric input + range slider field with inline validation.
 */
export function InputField({
  id,
  label,
  value,
  onChange,
  onSliderChange,
  error,
  min,
  max,
  sliderMax = max,
  step = 1,
  prefix,
  suffix,
  hint,
  minLabel,
  maxLabel,
  headerAction,
  placeholder,
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const numericValue = Number(String(value).replace(/,/g, ''));
  const sliderValue = Number.isFinite(numericValue)
    ? Math.min(sliderMax, Math.max(min, numericValue))
    : min;
  const sliderProgress =
    sliderMax > min ? ((sliderValue - min) / (sliderMax - min)) * 100 : 0;

  return (
    <div className={`field-group ${error ? 'field-group--error' : ''}`}>
      <div className="field-header">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        <div className="field-header-right">
          {headerAction}
          <div className={`input-box ${error ? 'input-box--error' : ''}`}>
            {prefix && <span className="input-affix">{prefix}</span>}
            <input
              id={id}
              type="text"
              inputMode="decimal"
              value={value}
              placeholder={placeholder}
              onChange={(e) => onChange(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : hint ? hintId : undefined}
              className="input-control"
            />
            {suffix && <span className="input-affix input-affix--suffix">{suffix}</span>}
          </div>
        </div>
      </div>

      {hint && !error && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="field-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <div className="slider-wrap">
        <input
          type="range"
          min={min}
          max={sliderMax}
          step={step}
          value={sliderValue}
          onChange={(e) => onSliderChange(e.target.value)}
          aria-label={`${label} slider`}
          className="range-slider"
          style={{ '--slider-progress': `${sliderProgress}%` }}
        />
        <div className="slider-labels" aria-hidden="true">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      </div>
    </div>
  );
}
