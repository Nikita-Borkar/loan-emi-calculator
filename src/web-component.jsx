import React from 'react';
import { createRoot } from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';

/**
 * Registers <loan-emi-calculator> as a standard Custom Element (Web Component)
 * powered by React so it can also be embedded directly in plain HTML pages.
 */
class LoanEmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return ['amount', 'rate', 'tenure', 'tenure-unit'];
  }

  connectedCallback() {
    if (!this._mountPoint) {
      this._mountPoint = document.createElement('div');
      this.appendChild(this._mountPoint);
    }
    if (!this._root) {
      this._root = createRoot(this._mountPoint);
    }
    this.renderComponent();
  }

  attributeChangedCallback() {
    if (this._root) {
      this.renderComponent();
    }
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
      this._root = null;
    }
  }

  renderComponent() {
    const amountAttr = Number(this.getAttribute('amount'));
    const rateAttr = Number(this.getAttribute('rate'));
    const tenureAttr = Number(this.getAttribute('tenure'));
    const tenureUnitAttr = this.getAttribute('tenure-unit');

    const props = {
      defaultAmount: Number.isFinite(amountAttr) && amountAttr > 0 ? amountAttr : 500000,
      defaultRate: Number.isFinite(rateAttr) && rateAttr >= 0 && this.hasAttribute('rate') ? rateAttr : 11.5,
      defaultTenure: Number.isFinite(tenureAttr) && tenureAttr > 0 ? tenureAttr : 3,
      defaultTenureUnit: tenureUnitAttr === 'months' ? 'months' : 'years',
    };

    this._root.render(React.createElement(EmiCalculator, props));
  }
}

export function registerEmiWebComponent(tagName = 'loan-emi-calculator') {
  if (typeof window !== 'undefined' && 'customElements' in window && !customElements.get(tagName)) {
    customElements.define(tagName, LoanEmiCalculatorElement);
  }
}

export { LoanEmiCalculatorElement };
