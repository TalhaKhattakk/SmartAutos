import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
      <Link to="/" className="font-medium hover:text-[#28566A]">
        Home
      </Link>
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          {item.to ? (
            <Link to={item.to} className="font-medium hover:text-[#28566A]">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#243447]">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
