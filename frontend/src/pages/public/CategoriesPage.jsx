import React from 'react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { CategoryCard } from '../../components/CategoryCard';

export function CategoriesPage() {
  const { categories, listings } = useApp();
  const published = listings.filter((l) => ['Published', 'Published (Queued for Review)'].includes(l.status));

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Categories' }]} />
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#243447]">Spare Parts Categories</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore catalogue-driven automotive spare part categories maintained by SmartAutos administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              itemCount={published.filter((l) => l.category === cat.name).length}
            />
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
