import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ page, totalPages, totalItems, onPageChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5EE] pt-4">
      <p className="text-xs text-[#64748B]">
        Page <span className="font-semibold text-[#243447]">{page}</span> of{' '}
        <span className="font-semibold text-[#243447]">{totalPages}</span>
        {totalItems !== undefined ? ` (${totalItems} total results)` : ''}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#DCE5EE] bg-white px-2.5 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA] disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`h-8 min-w-[32px] rounded-[8px] px-2 text-xs font-semibold transition-colors ${
              p === page
                ? 'bg-[#28566A] text-white'
                : 'border border-[#DCE5EE] bg-white text-[#243447] hover:bg-[#E8F1FA]'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#DCE5EE] bg-white px-2.5 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA] disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
