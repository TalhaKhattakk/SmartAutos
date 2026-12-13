import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Search, Trash2, XCircle } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { PartImage } from '../../components/PartImage';
import { ConditionBadge, RiskIndicator, StatusBadge } from '../../components/Badges';
import { ConfirmModal } from '../../components/Modal';
import { formatPKR } from '../../utils/formatters';

export function AdminListingsPage() {
  const { listings, users, categories, adminModerateListing } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [condFilter, setCondFilter] = useState('');
  const [sellerFilter, setSellerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionModal, setActionModal] = useState(null);

  const sellers = users.filter((u) => u.roles.includes('seller'));

  const filtered = useMemo(() => {
    return listings
      .filter((l) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return l.title.toLowerCase().includes(q) || l.id.toLowerCase().includes(q);
      })
      .filter((l) => (!catFilter ? true : l.category === catFilter))
      .filter((l) => (!condFilter ? true : l.condition === condFilter))
      .filter((l) => (!sellerFilter ? true : l.sellerId === sellerFilter))
      .filter((l) => (!statusFilter ? true : l.status === statusFilter));
  }, [listings, search, catFilter, condFilter, sellerFilter, statusFilter]);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface p-5">
          <h1 className="text-xl font-bold text-[#243447]">Listing Management</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Inspect all marketplace listings, approve or reject submissions, and remove prohibited items.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or ID..."
                className="input-field py-2 pl-9 text-xs"
              />
            </div>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select value={condFilter} onChange={(e) => setCondFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Conditions</option>
              <option value="New">New</option>
              <option value="Used">Used</option>
              <option value="Refurbished">Refurbished</option>
            </select>
            <select value={sellerFilter} onChange={(e) => setSellerFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Sellers</option>
              {sellers.map((s) => <option key={s.id} value={s.id}>{s.businessName || s.name}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Statuses</option>
              {['Published', 'Published (Queued for Review)', 'Held for review', 'Rejected', 'Paused', 'Removed', 'Draft'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE]">
                {filtered.map((l) => {
                  const seller = users.find((u) => u.id === l.sellerId);
                  return (
                    <tr key={l.id} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <PartImage src={l.images?.[0]?.url} alt={l.title} className="h-10 w-12 shrink-0 rounded border border-[#DCE5EE]" />
                          <div className="min-w-0 max-w-[210px]">
                            <p className="truncate font-bold text-[#243447]">{l.title}</p>
                            <p className="font-mono text-[10px] text-[#64748B]">{l.id} • {l.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">{seller?.businessName || seller?.name}</td>
                      <td className="px-4 py-3"><ConditionBadge condition={l.condition} /></td>
                      <td className="px-4 py-3 font-bold text-[#243447]">{formatPKR(l.price)}</td>
                      <td className="px-4 py-3"><RiskIndicator level={l.fraudRisk || 'Low'} score={l.fraudScore} /></td>
                      <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Link to={`/admin/moderation/${l.id}`} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]" title="Inspect Details">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setActionModal({ listing: l, decision: 'Approve' })}
                            className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActionModal({ listing: l, decision: 'Reject' })}
                            className="rounded p-1.5 text-amber-700 hover:bg-amber-50"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActionModal({ listing: l, decision: 'Remove' })}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Remove Prohibited Listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        onConfirm={(reason) => adminModerateListing(actionModal.listing.id, actionModal.decision, reason)}
        title={`${actionModal?.decision} Listing`}
        message={`Enter a moderation reason to ${actionModal?.decision?.toLowerCase()} "${actionModal?.listing?.title}". This decision updates visibility immediately and appends to the audit log.`}
        confirmLabel={actionModal?.decision || 'Confirm'}
        danger={actionModal?.decision === 'Reject' || actionModal?.decision === 'Remove'}
        requireReason={true}
      />
    </AdminLayout>
  );
}
