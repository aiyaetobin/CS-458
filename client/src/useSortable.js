import { useMemo, useState } from 'react';

// Click-to-sort for results tables.
//
// columns: { [key]: (row) => value } — how to read each sortable column's value.
// Values can be numbers or strings; null / undefined count as "unknown" and
// always stay at the bottom, whichever direction is chosen.
//
// First click on a column sorts ascending (A→Z, lowest first),
// clicking the same column again flips it.
// Until a header is clicked, rows keep the order they arrived in.
export function useSortable(rows, columns)
{
  const [sort, setSort] = useState({ key: null, direction: 'asc' });

  const sortedRows = useMemo(() =>
  {
    const getValue = columns[sort.key];
    if (!getValue)
    {
      return rows;
    }

    const flip = sort.direction === 'asc' ? 1 : -1;

    // copy first: sort() changes the array in place, and rows is React state
    return [...rows].sort((a, b) =>
    {
      const valueA = getValue(a);
      const valueB = getValue(b);
      const unknownA = valueA === null || valueA === undefined;
      const unknownB = valueB === null || valueB === undefined;

      if (unknownA || unknownB)
      {
        return unknownA === unknownB ? 0 : unknownA ? 1 : -1;
      }

      if (typeof valueA === 'number' && typeof valueB === 'number')
      {
        return (valueA - valueB) * flip;
      }

      // numeric: true so "Book 2" sorts before "Book 10"
      return String(valueA).localeCompare(String(valueB), undefined, {
        numeric: true,
        sensitivity: 'base',
      }) * flip;
    });
  }, [rows, columns, sort]);

  const toggleSort = (key) =>
  {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  return { sortedRows, sort, toggleSort };
}
