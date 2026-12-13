import React from 'react';
import { Minus, Plus } from 'lucide-react';

export function QuantitySelector({ value, max = 99, min = 1, onChange, disabled = false }) {
  return (
    <div className="inline-flex items-center rounded-[10px] border border-[#DCE5EE] bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        className="flex h-9 w-9 items-center justify-center text-[#243447] hover:bg-[#E8F1FA] disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[36px] text-center text-sm font-semibold text-[#243447]">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        className="flex h-9 w-9 items-center justify-center text-[#243447] hover:bg-[#E8F1FA] disabled:opacity-40"
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
