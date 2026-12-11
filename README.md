# Loan EMI Calculator — Credit Samadhaan Frontend Task

A responsive, accessible **Loan EMI Calculator** built with **React** and **Vite**, packaged both as a reusable React component (`<EmiCalculator />`) and a standard Web Component (`<loan-emi-calculator>`).

![React](https://img.shields.io/badge/React-18-149eca?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Web Component](https://img.shields.io/badge/Web%20Component-Custom%20Element-0d9488?style=flat-square)

---

## ✨ Features

- **Real-Time EMI Calculation:** Instant output for **Monthly EMI**, **Principal Amount**, **Total Interest Payable**, and **Total Payable**.
- **Synchronized Inputs & Sliders:** Type exact numbers (including comma-formatted values) or drag smooth range sliders with live Indian currency formatting (`₹` / Lakhs / Crore).
- **Years ↔ Months Toggle:** Switch tenure units seamlessly with automatic value conversion.
- **Strict Input Validation:** Field-level error feedback with `aria-invalid` and `role="alert"` for empty, non-numeric, negative, fractional-month, and out-of-range inputs—never showing `NaN` or stale outputs.
- **0% Interest Edge Case:** Explicitly handles `0% p.a.` loans (`EMI = Principal ÷ Months`) without division-by-zero errors.
- **Interactive Visual Breakdown:** Custom lightweight SVG donut chart comparing **Principal vs. Interest** share—zero heavy charting library dependencies.
- **Quick Loan Presets & Reset:** One-click presets for *Personal Loan*, *Car Loan*, and *Home Loan*, plus a *Reset* action.
- **Yearly Repayment Schedule:** Collapsible year-by-year amortization table showing principal paid, interest paid, and ending balance.
- **Responsive & Accessible:** Mobile-first layout (`320px+` to desktop), keyboard navigable, and screen-reader friendly.

---

## 🧮 Formula & Design Thinking

The calculator uses the standard **reducing-balance EMI formula**:

$$
\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}
$$

Where:
- $P$ = Principal loan amount (`₹`)
- $r$ = Monthly interest rate ($\frac{\text{Annual Rate}}{12 \times 100}$)
- $n$ = Loan tenure in months

### Key Engineering Decisions
1. **Zero-interest safety:** When $r = 0$, the standard formula evaluates to $0/0$. The utility branches cleanly to $\text{EMI} = P / n$ with `totalInterest = 0`.
2. **Consistent rounding:** `totalPayable` is derived from `rawEmi * months` and `totalInterest = totalPayable - principal`, ensuring `Principal + Total Interest === Total Payable` without 1-rupee rounding drift.
3. **Uncontrolled typing experience:** Inputs use `inputMode="decimal"` text controls so users can clear or edit digits freely while seeing immediate validation feedback instead of being blocked mid-keystroke.
4. **Dual consumption:** Implemented as a clean React component (`EmiCalculator`) and registered as a Custom Element (`<loan-emi-calculator>`) for framework-agnostic embedding.

---

## 🛡️ Validation Rules

| Field | Allowed Range | Additional Rules |
| :--- | :--- | :--- |
| **Loan Amount** | `₹1,000` – `₹10,00,00,000` | Required, finite positive number |
| **Interest Rate** | `0%` – `50%` p.a. | Required, finite non-negative number |
| **Tenure (Years)** | `1` – `40` years | Whole or half-years (`value × 12` must be an integer) |
| **Tenure (Months)** | `1` – `480` months | Must be a whole integer |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>= 18`
- **npm** `>= 9`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Credit_Samadhan_Task

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

### Run Tests & Production Build

```bash
# Run unit & component tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🧩 Reusable Component Usage

### As a React Component

```jsx
import { EmiCalculator } from './components/EmiCalculator';

export function App() {
  return (
    <EmiCalculator
      defaultAmount={500000}
      defaultRate={11.5}
      defaultTenure={3}
      defaultTenureUnit="years"
      onCalculate={(result, validation) => {
        console.log(result, validation);
      }}
    />
  );
}
```

### As a Web Component (Custom Element)

```html
<loan-emi-calculator
  amount="1000000"
  rate="9.2"
  tenure="5"
  tenure-unit="years"
></loan-emi-calculator>
```

---

## 📁 Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                  # App entry & Web Component registration
    ├── App.jsx                   # Page layout & header
    ├── web-component.jsx         # <loan-emi-calculator> Custom Element wrapper
    ├── components/
    │   ├── EmiCalculator.jsx     # Core calculator component
    │   ├── InputField.jsx        # Synchronized input + slider + validation UI
    │   ├── DonutChart.jsx        # Custom SVG Principal vs. Interest chart
    │   └── ScheduleTable.jsx     # Yearly amortization table
    ├── utils/
    │   ├── emi.js                # EMI math, schedule builder & INR formatters
    │   └── validation.js         # Field & form validation rules
    ├── styles/
    │   └── index.css             # Responsive design tokens & styles
    └── test/
        ├── setup.js
        ├── emi.test.js           # Unit tests for math & validation
        └── EmiCalculator.test.jsx# Component & Custom Element tests
```
