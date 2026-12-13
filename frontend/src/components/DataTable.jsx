import React from 'react';

export function DataTable({ columns = [], data = [], emptyMessage = 'No records found.' }) {
  if (!data.length) {
    return (
      <div className="card-surface p-8 text-center text-sm text-[#64748B]">{emptyMessage}</div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-xs font-semibold uppercase tracking-wide text-[#243447]">
              {columns.map((col) => (
                <th key={col.key} className="whitespace-nowrap px-4 py-3">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE5EE]">
            {data.map((row, idx) => (
              <tr key={row.id || idx} className="transition-colors hover:bg-[#FAF8F3]/70">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 align-middle text-[#243447]">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
