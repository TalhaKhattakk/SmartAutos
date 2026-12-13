import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, ShoppingCart, Trash2, X } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { comparisonExample } from '../../components/AiExamples';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { PartImage } from '../../components/PartImage';
import { ConditionBadge } from '../../components/Badges';
import { EmptyState } from '../../components/EmptyState';
import { ComingSoon } from '../../components/ComingSoon';
import { formatPKR } from '../../utils/formatters';

export function ComparePage() {
  const {
    compareIds,
    listings,
    toggleCompare,
    clearCompare,
    addToCart,
  } = useApp();

  const products = useMemo(
    () => compareIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean),
    [compareIds, listings]
  );

  // Objective best-value calculations (never highlight if tied or missing)
  const lowestPrice = products.length >= 2 ? Math.min(...products.map((p) => p.price)) : null;
  const priceCount = products.filter((p) => p.price === lowestPrice).length;
  const bestPriceId = priceCount === 1 ? products.find((p) => p.price === lowestPrice)?.id : null;

  const maxWarranty = products.length >= 2 ? Math.max(...products.map((p) => p.warrantyMonths || 0)) : null;
  const warrantyCount = products.filter((p) => (p.warrantyMonths || 0) === maxWarranty).length;
  const bestWarrantyId = maxWarranty > 0 && warrantyCount === 1 ? products.find((p) => p.warrantyMonths === maxWarranty)?.id : null;

  const specKeys = useMemo(() => {
    const keys = new Set();
    products.forEach((p) => {
      Object.keys(p.specs || {}).forEach((k) => keys.add(k));
    });
    return [...keys];
  }, [products]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Smart Product Comparison' }]} />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#243447]">Smart Product Comparison</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Compare 2 to 4 spare parts side by side across price, condition, compatibility, warranty, and technical specs.
            </p>
          </div>
          {products.length > 0 && (
            <button type="button" onClick={clearCompare} className="btn-secondary py-2 text-xs text-red-600">
              <Trash2 className="h-3.5 w-3.5" /> Clear Comparison
            </button>
          )}
        </div>

        {products.length < 2 ? (
          <EmptyState
            icon={GitCompare}
            title={products.length === 1 ? 'Select at least 1 more product' : 'No products selected for comparison'}
            description="Add between 2 and 4 spare parts from the Shop Parts page or product detail pages to compare them side by side."
            actions={<Link to="/shop" className="btn-primary">Browse Spare Parts</Link>}
          />
        ) : (
          <div className="space-y-6">
            {/* Comparison Table */}
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/50">
                      <th className="w-44 p-4 font-bold text-[#243447]">Attribute</th>
                      {products.map((p) => (
                        <th key={p.id} className="min-w-[200px] p-4 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <Link to={`/products/${p.id}`} className="block">
                              <PartImage src={p.images?.[0]?.url} alt={p.title} className="h-28 w-36 rounded-[8px] border border-[#DCE5EE]" />
                              <p className="mt-2 text-sm font-bold text-[#243447] hover:text-[#28566A]">{p.title}</p>
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleCompare(p.id)}
                              className="rounded p-1 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                              aria-label={`Remove ${p.title}`}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE5EE]">
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Price (PKR)</th>
                      {products.map((p) => (
                        <td
                          key={p.id}
                          className={`px-4 py-3 text-sm font-extrabold ${
                            p.id === bestPriceId ? 'bg-emerald-50/70 text-emerald-800' : 'text-[#243447]'
                          }`}
                        >
                          {formatPKR(p.price)}
                          {p.id === bestPriceId && (
                            <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              Lowest Price
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Brand</th>
                      {products.map((p) => (
                        <td key={p.id} className="px-4 py-3 font-medium text-[#243447]">{p.brand}</td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Condition</th>
                      {products.map((p) => (
                        <td key={p.id} className="px-4 py-3">
                          <ConditionBadge condition={p.condition} />
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">
                        Seller-Declared Fitment
                      </th>
                      {products.map((p) => (
                        <td key={p.id} className="px-4 py-3">
                          <span className="text-[#64748B]">
                            {p.universal
                              ? 'Universal'
                              : [...new Set((p.declaredFitments || []).map((f) => `${f.make} ${f.model}`))].join(', ') || '—'}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Warranty</th>
                      {products.map((p) => (
                        <td
                          key={p.id}
                          className={`px-4 py-3 font-medium ${
                            p.id === bestWarrantyId ? 'bg-emerald-50/70 text-emerald-800' : 'text-[#243447]'
                          }`}
                        >
                          {p.warrantyMonths > 0 ? `${p.warrantyMonths} month(s)` : 'No warranty'}
                          {p.id === bestWarrantyId && (
                            <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              Longest
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Stock Availability</th>
                      {products.map((p) => (
                        <td key={p.id} className="px-4 py-3 font-semibold">
                          <span className={p.stock > 0 ? 'text-emerald-700' : 'text-red-600'}>
                            {p.stock > 0 ? `${p.stock} available` : 'Out of stock'}
                          </span>
                        </td>
                      ))}
                    </tr>
                    {specKeys.map((key) => (
                      <tr key={key}>
                        <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">{key}</th>
                        {products.map((p) => (
                          <td key={p.id} className="px-4 py-3 text-[#64748B]">
                            {p.specs?.[key] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th className="bg-[#FAF8F3] px-4 py-3 font-semibold text-[#243447]">Actions</th>
                      {products.map((p) => (
                        <td key={p.id} className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <Link to={`/products/${p.id}`} className="btn-secondary py-1.5 text-xs">
                              View
                            </Link>
                            <button
                              type="button"
                              disabled={p.stock <= 0}
                              onClick={() => addToCart(p.id, 1)}
                              className="btn-primary py-1.5 text-xs"
                            >
                              <ShoppingCart className="h-3 w-3" /> Add
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <ComingSoon
              title="AI Comparison Summary"
              description="Will explain the differences and suggest which part to choose."
              action="Generate Summary"
              example={comparisonExample}
            />
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
