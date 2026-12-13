import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, Trash2, X } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { PartImage } from './PartImage';
import { formatPKR } from '../utils/formatters';

export function CompareTray() {
  const { compareIds, listings, toggleCompare, clearCompare } = useApp();

  if (!compareIds.length) return null;

  const items = compareIds
    .map((id) => listings.find((l) => l.id === id))
    .filter(Boolean);

  if (!items.length) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 rounded-[14px] border border-[#28566A]/25 bg-white p-3.5 shadow-elevated">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-[#28566A]" />
          <span className="text-xs font-bold text-[#243447]">
            Compare Parts ({items.length}/4)
          </span>
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-2 py-1"
            >
              <PartImage src={item.images?.[0]?.url} alt={item.title} className="h-7 w-7 rounded" />
              <div className="max-w-[120px]">
                <p className="truncate text-[11px] font-semibold text-[#243447]">{item.title}</p>
                <p className="text-[10px] text-[#64748B]">{formatPKR(item.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleCompare(item.id)}
                className="rounded p-0.5 text-[#64748B] hover:text-red-600"
                aria-label={`Remove ${item.title} from comparison`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1 rounded-[8px] border border-[#DCE5EE] px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <Link
            to="/compare"
            className={`btn-primary py-1.5 text-xs ${items.length < 2 ? 'pointer-events-none opacity-50' : ''}`}
          >
            Compare Now ({items.length})
          </Link>
        </div>
      </div>
    </div>
  );
}
