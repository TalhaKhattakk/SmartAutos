import React from 'react';
import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

const STEPS = ['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Completed'];

export function OrderTimeline({ status, timeline = [] }) {
  if (status === 'Cancelled') {
    return (
      <div className="rounded-[12px] border border-red-200 bg-red-50/70 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-red-700">
          <XCircle className="h-5 w-5" />
          Order Cancelled
        </div>
        <div className="mt-3 space-y-2">
          {timeline.map((t, idx) => (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-xs text-red-900">
              <span className="font-semibold">{t.status}: {t.note}</span>
              <span className="text-red-700">{formatDateTime(t.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx;
          const entry = timeline.find((t) => t.status === step);
          return (
            <div
              key={step}
              className={`rounded-[10px] border p-3 ${
                done ? 'border-emerald-200 bg-emerald-50/60' : 'border-[#DCE5EE] bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300" />
                )}
                <span className={`text-xs font-bold ${done ? 'text-emerald-800' : 'text-[#64748B]'}`}>{step}</span>
              </div>
              <p className="mt-1 text-[11px] text-[#64748B]">
                {entry ? formatDateTime(entry.timestamp) : 'Pending'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
