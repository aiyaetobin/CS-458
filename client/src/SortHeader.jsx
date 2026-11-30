import React from 'react';

// A table header cell whose label is a button that sorts by that column.
// Shows ▲ / ▼ on the active column and a faint ↕ on the others,
// and sets aria-sort so screen readers announce the current order.
function SortHeader({ label, columnKey, sort, onSort, className = '' })
{
  const isActive = sort.key === columnKey;
  const ariaSort = isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';

  let icon = '↕';
  if (isActive)
  {
    icon = sort.direction === 'asc' ? '▲' : '▼';
  }

  return (
    <th scope="col" className={className} aria-sort={ariaSort}>
      <button
        type="button"
        className={`sort-button${isActive ? ' sort-button-active' : ''}`}
        onClick={() => onSort(columnKey)}
      >
        <span>{label}</span>
        <span className="sort-icon" aria-hidden="true">{icon}</span>
      </button>
    </th>
  );
}

export default SortHeader;
