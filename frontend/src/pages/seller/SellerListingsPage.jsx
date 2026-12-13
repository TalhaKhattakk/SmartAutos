import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Edit2, Eye, Pause, Play, PlusCircle, RefreshCw, Search, Trash2 } from 'lucide-react';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { conditionExample } from '../../components/AiExamples';
import { PartImage } from '../../components/PartImage';
import { ConditionBadge, StatusBadge } from '../../components/Badges';
import { ComingSoon } from '../../components/ComingSoon';
import { Pagination } from '../../components/Pagination';
import { ConfirmModal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function SellerListingsPage() {
  const { currentUser, listings, categories, updateListingLifecycle } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('updated');
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const pageSize = 8;

  const filtered = useMemo(() => {
    let list = listings.filter((l) => l.sellerId === currentUser?.id);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((l) => l.title.toLowerCase().includes(q) || (l.partNumber && l.partNumber.toLowerCase().includes(q)));
    }
    if (category) list = list.filter((l) => l.category === category);
    if (condition) list = list.filter((l) => l.condition === condition);
    if (statusFilter) list = list.filter((l) => l.status === statusFilter);

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return list;
  }, [listings, currentUser, search, category, condition, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <SellerLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">My Listings</h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Manage inventory, condition reports, moderation feedback, and listing statuses.
            </p>
          </div>
          <Link to="/seller/listings/new" className="btn-primary py-2 text-xs">
            <PlusCircle className="h-4 w-4" /> Add New Listing
          </Link>
        </div>

        {/* Filters */}
        <div className="card-surface grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search title or part #..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="input-field py-2 text-xs">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={condition} onChange={(e) => { setCondition(e.target.value); setPage(1); }} className="input-field py-2 text-xs">
            <option value="">All Conditions</option>
            <option value="New">New</option>
            <option value="Used">Used</option>
            <option value="Refurbished">Refurbished</option>
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field py-2 text-xs">
            <option value="">All Statuses</option>
            {['Draft', 'Published', 'Published (Queued for Review)', 'Held for review', 'Rejected', 'Paused', 'Removed'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field py-2 text-xs">
            <option value="updated">Sort: Recently Updated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {paginated.length === 0 ? (
          <EmptyState
            title="No matching listings"
            description="Adjust your filters or add a new spare part listing."
            actions={<Link to="/seller/listings/new" className="btn-primary">Add New Listing</Link>}
          />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5EE]">
                  {paginated.map((l) => (
                    <tr key={l.id} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <PartImage src={l.images?.[0]?.url} alt={l.title} className="h-11 w-14 shrink-0 rounded border border-[#DCE5EE]" />
                          <div className="min-w-0 max-w-[200px]">
                            <Link to={`/seller/listings/${l.id}`} className="block truncate font-bold text-[#243447] hover:text-[#28566A]">
                              {l.title}
                            </Link>
                            <span className="font-mono text-[10px] text-[#64748B]">{l.partNumber || l.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{l.category}</td>
                      <td className="px-4 py-3 font-bold text-[#243447]">{formatPKR(l.price)}</td>
                      <td className="px-4 py-3">
                        <span className={l.stock > 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-red-600'}>
                          {l.stock > 0 ? l.stock : 'Out of stock'}
                        </span>
                      </td>
                      <td className="px-4 py-3"><ConditionBadge condition={l.condition} /></td>
                      <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                      <td className="px-4 py-3 text-[#64748B]">{formatDate(l.updatedAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Link to={`/seller/listings/${l.id}`} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]" title="View details">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link to={`/seller/listings/${l.id}/edit`} className="rounded p-1.5 text-[#243447] hover:bg-[#E8F1FA]" title="Edit listing">
                            <Edit2 className="h-4 w-4" />
                          </Link>
                          {(l.status === 'Published' || l.status === 'Published (Queued for Review)') && (
                            <button
                              type="button"
                              onClick={() => updateListingLifecycle(l.id, 'pause')}
                              className="rounded p-1.5 text-amber-700 hover:bg-amber-50"
                              title="Pause listing"
                            >
                              <Pause className="h-4 w-4" />
                            </button>
                          )}
                          {l.status === 'Paused' && (
                            <button
                              type="button"
                              onClick={() => updateListingLifecycle(l.id, 'reactivate')}
                              className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                              title="Reactivate listing"
                            >
                              <Play className="h-4 w-4" />
                            </button>
                          )}
                          {l.status === 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => updateListingLifecycle(l.id, 'resubmit')}
                              className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]"
                              title="Resubmit for Review"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmTarget(l)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 pb-4">
              <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => confirmTarget && updateListingLifecycle(confirmTarget.id, 'delete')}
        title="Delete Listing"
        message={`Are you sure you want to permanently delete "${confirmTarget?.title}"? Note: Listings linked to orders cannot be deleted (you may pause them instead).`}
        confirmLabel="Delete Listing"
        danger={true}
      />
    </SellerLayout>
  );
}

export function SellerListingDetailPage() {
  const { id } = useParams();
  const { currentUser, listings, updateListingLifecycle } = useApp();
  const listing = listings.find((l) => l.id === id && l.sellerId === currentUser?.id);
  if (!listing) {
    return (
      <SellerLayout>
        <EmptyState
          title="Listing Not Found"
          description="You do not own this listing or it has been removed."
          actions={<Link to="/seller/listings" className="btn-primary">Back to My Listings</Link>}
        />
      </SellerLayout>
    );
  }

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={listing.status} />
              <ConditionBadge condition={listing.condition} />
            </div>
            <h1 className="mt-2 text-xl font-bold text-[#243447]">{listing.title}</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              {listing.category} • {listing.brand} • Price: <strong className="text-[#243447]">{formatPKR(listing.price)}</strong> • Stock: <strong>{listing.stock}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/seller/listings/${listing.id}/edit`} className="btn-primary py-2 text-xs">
              <Edit2 className="h-3.5 w-3.5" /> Edit Listing
            </Link>
            {listing.status === 'Rejected' && (
              <button type="button" onClick={() => updateListingLifecycle(listing.id, 'resubmit')} className="btn-secondary py-2 text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Resubmit for Review
              </button>
            )}
          </div>
        </div>

        {/* Seller-Facing Moderation Feedback (Never exposes confidential internal fraud score) */}
        {(listing.status === 'Held for review' || listing.status === 'Rejected' || listing.moderationFeedback) && (
          <div className="rounded-[12px] border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <h2 className="font-bold">Moderation Status &amp; Requested Changes</h2>
                <p className="mt-1">
                  {listing.moderationFeedback
                    ? `Administrator Decision (${listing.moderationFeedback.decision}): ${listing.moderationFeedback.reason}`
                    : 'Your listing is waiting for an administrator to approve it before buyers can see it.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <ComingSoon
          title="AI Condition Analysis Reports"
          description="Will grade your listing photos and keep a history of reports."
          action="Analyze Condition"
          example={conditionExample}
        />
      </div>
    </SellerLayout>
  );
}
