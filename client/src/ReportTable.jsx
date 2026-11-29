import React from 'react';

// Table of least-used items. Used for a freshly generated report on the
// search page and for each report on the saved reports page.
function ReportTable({ items })
{
  return (
    <div className="table-wrapper">
      <table className="results-table">
        <thead>
          <tr>
            <th scope="col">Book</th>
            <th scope="col" className="numeric">Loans</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={`${item.isbn}-${index}`}>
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
