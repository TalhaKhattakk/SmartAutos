import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { CompatibilityPanel } from '../../components/CompatibilityPanel';
import { PartImage } from '../../components/PartImage';
import { EmptyState } from '../../components/EmptyState';
import { formatPKR } from '../../utils/formatters';

export function CompatibilityPage() {
  const { productId } = useParams();
  const { listings } = useApp();
  const listing = listings.find((l) => l.id === productId);

  if (!listing) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-12">
          <EmptyState
            title="Product Not Found"
            description="Unable to run compatibility check because this listing could not be found."
            actions={<Link to="/shop" className="btn-primary">Browse Parts</Link>}
          />
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Shop Parts', to: '/shop' },
            { label: listing.title, to: `/products/${listing.id}` },
            { label: 'Compatibility Checker' },
          ]}
        />

        <div className="card-surface mb-6 flex flex-wrap items-center gap-4 p-4">
          <PartImage src={listing.images?.[0]?.url} alt={listing.title} className="h-20 w-24 rounded-[10px]" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#28566A]">{listing.brand} • {listing.category}</p>
            <h1 className="text-lg font-bold text-[#243447]">{listing.title}</h1>
            <p className="mt-0.5 text-sm font-bold text-[#243447]">{formatPKR(listing.price)}</p>
          </div>
          <Link to={`/products/${listing.id}`} className="btn-secondary py-2 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Product
          </Link>
        </div>

        <CompatibilityPanel listing={listing} compact={false} />
      </div>
    </PublicLayout>
  );
}
