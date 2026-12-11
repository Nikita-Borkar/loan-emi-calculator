import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmiCalculator } from '../components/EmiCalculator';
import { registerEmiWebComponent } from '../web-component';

describe('<EmiCalculator /> component', () => {
  it('renders default outputs for ₹5,00,000 at 11.5% for 3 years', () => {
    render(<EmiCalculator />);

    expect(screen.getByTestId('monthly-emi-output')).toHaveTextContent('₹16,488');
    expect(screen.getByTestId('principal-output')).toHaveTextContent('₹5,00,000');
    expect(screen.getByTestId('total-interest-output')).toHaveTextContent('₹93,568');
    expect(screen.getByTestId('total-payable-output')).toHaveTextContent('₹5,93,568');
  });

  it('recalculates when inputs or presets change', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.click(screen.getByRole('button', { name: 'Home Loan' }));
    expect(screen.getByLabelText('Loan Amount')).toHaveValue('5000000');
    expect(screen.getByTestId('monthly-emi-output')).toHaveTextContent('₹43,391');

    const amountInput = screen.getByLabelText('Loan Amount');
    await user.clear(amountInput);
    await user.type(amountInput, '1000000');
    expect(screen.getByTestId('principal-output')).toHaveTextContent('₹10,00,000');
  });

  it('converts tenure smoothly when toggling between Years and Months', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.click(screen.getByRole('button', { name: 'Mo' }));
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue('36');
    expect(screen.getByTestId('monthly-emi-output')).toHaveTextContent('₹16,488');

    await user.click(screen.getByRole('button', { name: 'Yr' }));
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue('3');
  });

  it('shows accessible validation errors and hides stale outputs on invalid input', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    const rateInput = screen.getByLabelText('Interest Rate (p.a.)');
    await user.clear(rateInput);
    await user.type(rateInput, '80');

    expect(screen.getByRole('alert')).toHaveTextContent(/between 0% and 50%/i);
    expect(screen.getByTestId('monthly-emi-output')).toHaveTextContent('—');
    expect(screen.getByTestId('total-interest-output')).toHaveTextContent('—');

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('monthly-emi-output')).toHaveTextContent('₹16,488');
  });

  it('toggles the yearly repayment schedule', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    const toggleBtn = screen.getByRole('button', {
      name: /view yearly repayment schedule/i,
    });
    await user.click(toggleBtn);

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Year 1')).toBeInTheDocument();
    expect(screen.getByText('Year 3')).toBeInTheDocument();
  });

  it('registers <loan-emi-calculator> as a Custom Element', () => {
    registerEmiWebComponent();
    expect(customElements.get('loan-emi-calculator')).toBeDefined();
  });
});
