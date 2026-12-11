import React from 'react';
import { Calculator } from 'lucide-react';
import { EmiCalculator } from './components/EmiCalculator';

export default function App() {
  return (
    <div className="page-shell">
      <div className="bg-glow bg-glow--top" aria-hidden="true" />
      <div className="bg-glow bg-glow--bottom" aria-hidden="true" />

      <header className="site-header">
        <div className="brand-pill">
          <Calculator size={16} aria-hidden="true" />
          <span>Credit Samadhaan · Financial Toolkit</span>
        </div>
        <h1 className="hero-title">Loan EMI Calculator</h1>
        <p className="hero-subtitle">
          Estimate your monthly installment, total interest cost, and repayment schedule before you borrow.
        </p>
      </header>

      <main className="main-container">
        <EmiCalculator />
      </main>

      <footer className="site-footer">
        <p>
          Built as a reusable React &amp; Web Component (<code>&lt;loan-emi-calculator&gt;</code>) with real-time validation.
        </p>
      </footer>
    </div>
  );
}
