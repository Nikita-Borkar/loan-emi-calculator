import React from 'react';
import { formatCurrency } from '../utils/emi';

/**
 * Year-by-year amortization breakdown table.
 */
export function ScheduleTable({ rows }) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="schedule-container">
      <div className="table-scroll">
        <table className="schedule-table">
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Principal Paid</th>
              <th scope="col">Interest Paid</th>
              <th scope="col">Total Payment</th>
              <th scope="col">Ending Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.year}>
                <td>Year {row.year}</td>
                <td>{formatCurrency(row.principalPaid)}</td>
                <td>{formatCurrency(row.interestPaid)}</td>
                <td>{formatCurrency(row.totalPaid)}</td>
                <td>{formatCurrency(row.closingBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
