import React from 'react';

export function StatCard({ title, value, subtitle, icon: Icon, tone = 'default' }) {
  const toneClasses = {
    default: 'bg-[#E8F1FA] text-[#28566A]',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
  };

  return (
    <div className="card-surface flex items-start justify-between p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">{title}</p>
        <p className="mt-2 text-2xl font-bold text-[#243447]">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${toneClasses[tone] || toneClasses.default}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
