import React from 'react';
import { Link } from 'react-router-dom';
import { PART_ARTWORK } from '../assets/partImages';

export function CategoryCard({ category, itemCount }) {
  const artworkFn = PART_ARTWORK[category.artworkKey] || PART_ARTWORK.engine;

  return (
    <Link
      to={`/category/${category.slug}`}
      className="card-surface group flex items-center gap-3 p-3 transition-all hover:border-[#28566A]/40 hover:shadow-elevated"
    >
      <img src={artworkFn(0)} alt="" loading="lazy" className="h-12 w-14 shrink-0 rounded-[8px] bg-[#F3F7FB] object-cover" />
      <div className="min-w-0">
        <h3 className="text-sm font-semibold leading-snug text-[#243447] group-hover:text-[#28566A]">{category.name}</h3>
        {itemCount !== undefined && <p className="mt-0.5 text-xs text-[#64748B]">{itemCount} parts</p>}
      </div>
    </Link>
  );
}
