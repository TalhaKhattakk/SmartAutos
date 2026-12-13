import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

export function ComingSoonBadge({ text = '(Not working yet)' }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
      {text}
    </span>
  );
}

/**
 * Screen for an AI feature that is not built yet. It shows where the button goes and, when clicked,
 * how a result will be laid out. The example is fixed sample text and is always labelled as such.
 */
export function ComingSoon({ title, description, action, example, children, className = '' }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`card-surface p-4 sm:p-5 ${className}`}>
      <h3 className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#243447]">
        <Sparkles className="h-4 w-4 text-[#28566A]" />
        {title}
        <ComingSoonBadge />
      </h3>
      <p className="mt-2 text-xs text-[#64748B]">{description}</p>
      {children}
      {action && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn-primary mt-3 py-2 text-xs">
          {action} (not working yet)
        </button>
      )}
      {open && (
        <div className="mt-3 rounded-[10px] border border-dashed border-amber-300 bg-amber-50/60 p-3 text-xs text-[#243447]">
          <p className="mb-2 font-bold uppercase tracking-wide text-amber-800">Example only, not a real result</p>
          {example}
        </div>
      )}
    </div>
  );
}
