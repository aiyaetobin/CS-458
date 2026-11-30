import React from 'react';
import SortHeader from './SortHeader.jsx';
import { useSortable } from './useSortable.js';

// how to read each column's value when sorting
const REPORT_COLUMNS = {
  book: (item) => item.title,
  loans: (item) => item.loanCount,
};

// Table of least-used items. Used for a freshly generated report on the
// search page and for each report on the saved reports page.
// Click a header to sort by it; click again to reverse.
function ReportTable({ items })
{
  const { sortedRows, sort, toggleSort } = useSortable(items, REPORT_COLUMNS);

  return (
    <div className="table-wrapper">
      <table className="results-table">
        <thead>
          <tr>
            <SortHeader label="Book" columnKey="book" sort={sort} onSort={toggleSort} />
            <SortHeader label="Loans" columnKey="loans" sort={sort} onSort={toggleSort} className="numeric" />
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((item, index) => (
            <tr key={`${item.isbn}-${item.title}-${index}`}>
              <td className="report-book-cell">
                <span className="report-book-title">{item.title}</span>
                <span className="report-book-details">
                  {item.author} · ISBN {item.isbn}
                </span>
              </td>
              <td className="numeric">{item.loanCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReportTable;
