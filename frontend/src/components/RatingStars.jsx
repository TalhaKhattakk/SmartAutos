import React from 'react';
import { Star } from 'lucide-react';

export function RatingStars({ rating = 0, count, size = 'sm', interactive = false, onChange }) {
  const sz = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" role={interactive ? 'radiogroup' : undefined} aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= (interactive ? rating : rounded);
          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                onClick={() => onChange?.(star)}
                className="rounded p-0.5 transition-transform hover:scale-110"
                aria-label={`${star} star${star > 1 ? 's' : ''}`}
              >
                <Star className={`${sz} ${filled ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
              </button>
            );
          }
          return (
            <Star
              key={star}
              className={`${sz} ${filled ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
            />
          );
        })}
      </div>
      {!interactive && (
        <span className="text-xs font-medium text-[#64748B]">
          {Number(rating || 0).toFixed(1)}
          {count !== undefined ? ` (${count})` : ''}
        </span>
      )}
    </div>
  );
}
