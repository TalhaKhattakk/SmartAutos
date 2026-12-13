import React from 'react';
import { PackageOpen } from 'lucide-react';

export function EmptyState({ icon: Icon = PackageOpen, title, description, actions }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F1FA] text-[#28566A]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-[#243447]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#64748B]">{description}</p>}
      {actions && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </div>
  );
}
