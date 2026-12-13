import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Edit3, ShieldAlert, XCircle } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { conditionExample } from '../../components/AiExamples';
import { PartImage } from '../../components/PartImage';
import { RiskIndicator, StatusBadge } from '../../components/Badges';
import { ComingSoon } from '../../components/ComingSoon';
import { ConfirmModal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function AdminModerationQueuePage() {
  const { fraudFlags, listings, users } = useApp();
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [sortRisk, setSortRisk] = useState('high-first');

  const riskWeight = { High: 3, Medium: 2, Unscored: 2, Low: 1 };

  const queueItems = useMemo(() => {
    return fraudFlags
      .filter((f) => (!statusFilter ? true : f.reviewStatus === statusFilter))
      .map((f) => ({
        flag: f,
        listing: listings.find((l) => l.id === f.listingId),
      }))
      .filter((x) => Boolean(x.listing))
      .sort((a, b) => {
        if (sortRisk === 'high-first') {
          return (riskWeight[b.flag.riskLevel] || 0) - (riskWeight[a.flag.riskLevel] || 0);
        }
        return new Date(b.flag.createdAt) - new Date(a.flag.createdAt);
      });
  }, [fraudFlags, listings, statusFilter, sortRisk]);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Moderation Queue</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Review risky, edited and resubmitted listings. Every decision is written to the audit log.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto py-2 text-xs">
              <option value="">All Review Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approve">Approved</option>
              <option value="Reject">Rejected</option>
              <option value="Request Changes">Changes Requested</option>
              <option value="Cleared">Cleared by re-check</option>
            </select>
            <select value={sortRisk} onChange={(e) => setSortRisk(e.target.value)} className="input-field w-auto py-2 text-xs">
              <option value="high-first">Sort: Risk (High to Low)</option>
              <option value="newest">Sort: Newest First</option>
            </select>
          </div>
        </div>

        {queueItems.length === 0 ? (
          <EmptyState icon={ShieldAlert} title="Moderation Queue Clear" description="No flagged listings match the selected status filter." />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                    <th className="px-4 py-3">Listing</th>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Category / Price</th>
                    <th className="px-4 py-3">Risk Level</th>
                    <th className="px-4 py-3">Flag Reasons</th>
                    <th className="px-4 py-3">Review Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5EE]">
                  {queueItems.map(({ flag, listing }) => {
                    const seller = users.find((u) => u.id === listing.sellerId);
                    return (
                      <tr key={flag.id} className="hover:bg-[#FAF8F3]/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <PartImage src={listing.images?.[0]?.url} alt={listing.title} className="h-10 w-12 shrink-0 rounded border border-[#DCE5EE]" />
                            <div>
                              <p className="font-bold text-[#243447]">{listing.title}</p>
                              <p className="font-mono text-[10px] text-[#64748B]">{listing.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#64748B]">{seller?.businessName || seller?.name}</td>
                        <td className="px-4 py-3">
                          <p>{listing.category}</p>
                          <p className="font-bold text-[#243447]">{formatPKR(listing.price)}</p>
                        </td>
                        <td className="px-4 py-3"><RiskIndicator level={flag.riskLevel} score={flag.fraudScore} /></td>
                        <td className="max-w-[240px] px-4 py-3 text-[#64748B]">
                          <ul className="list-disc space-y-0.5 pl-4">
                            {flag.reasons.slice(0, 2).map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={flag.reviewStatus} /></td>
                        <td className="px-4 py-3 text-[#64748B]">{formatDate(flag.createdAt)}</td>
                        <td className="px-4 py-3">
                          <Link to={`/admin/moderation/${listing.id}`} className="btn-primary py-1.5 text-xs">
                            Review
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminModerationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    listings,
    users,
    fraudFlags,
    adminModerateListing,
  } = useApp();

  const [decisionModal, setDecisionModal] = useState(null);

  const listing = listings.find((l) => l.id === id);
  const seller = listing ? users.find((u) => u.id === listing.sellerId) : null;
  const flag = fraudFlags.find((f) => f.listingId === id);
  if (!listing) {
    return (
      <AdminLayout>
        <EmptyState title="Listing Not Found" actions={<Link to="/admin/moderation" className="btn-primary">Return to Queue</Link>} />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <Link to="/admin/moderation" className="inline-flex items-center gap-1 text-xs font-semibold text-[#28566A] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Queue
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#243447]">{listing.title}</h1>
              <StatusBadge status={listing.status} />
              {flag && <RiskIndicator level={flag.riskLevel} score={flag.fraudScore} />}
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Listing ID: <span className="font-mono">{listing.id}</span> • Seller:{' '}
              <Link to={`/admin/users/${seller?.id}`} className="font-bold text-[#28566A] hover:underline">
                {seller?.businessName || seller?.name}
              </Link>{' '}
              • Price: <strong>{formatPKR(listing.price)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setDecisionModal('Approve')} className="btn-primary bg-emerald-600 py-2 text-xs hover:bg-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Approve
            </button>
            <button type="button" onClick={() => setDecisionModal('Request Changes')} className="btn-secondary py-2 text-xs">
              <Edit3 className="h-4 w-4" /> Request Changes
            </button>
            <button type="button" onClick={() => setDecisionModal('Reject')} className="btn-danger py-2 text-xs">
              <XCircle className="h-4 w-4" /> Reject
            </button>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#243447]">Fraud Check and Review Notes (Admin Only)</h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Risk level comes from fixed rules on photos, wording and price. It is advisory: you make the decision.
          </p>
          {flag ? (
            <ul className="mt-3 list-disc space-y-1 rounded-[10px] border border-amber-200 bg-amber-50 p-4 pl-8 text-xs text-amber-900">
              {flag.reasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-[#64748B]">No review notes for this listing.</p>
          )}
        </div>

        {/* Listing Details & Condition Report */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-surface p-5 text-xs">
            <h2 className="text-sm font-bold text-[#243447]">Latest Listing Content</h2>
            <p className="mt-2 text-[#64748B]">{listing.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {listing.images.map((im, i) => (
                <PartImage key={im.id || i} src={im.url} alt={`Listing ${i + 1}`} className="h-28 w-full rounded-[8px] border border-[#DCE5EE]" />
              ))}
            </div>
          </div>

          <ComingSoon
            title="AI Condition Report"
            description="Will grade used parts from their photos. For now, check the photos by hand before approving."
            action="View Condition Report"
            example={conditionExample}
          />
        </div>

        {listing.moderationFeedback && (
          <div className="card-surface p-4 text-xs">
            <p className="font-bold text-[#243447]">Previous Moderation History</p>
            <p className="mt-1 text-[#64748B]">
              {listing.moderationFeedback.decision} — {listing.moderationFeedback.reason}
            </p>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(decisionModal)}
        onClose={() => setDecisionModal(null)}
        onConfirm={async (reason) => {
          const res = await adminModerateListing(listing.id, decisionModal, reason);
          if (res.ok) navigate('/admin/moderation');
        }}
        title={`${decisionModal} Flagged Listing`}
        message={`Enter your moderation reason to ${decisionModal?.toLowerCase()} "${listing.title}". The seller will be notified and an audit log entry will be created.`}
        confirmLabel={decisionModal || 'Submit'}
        danger={decisionModal === 'Reject'}
        requireReason={true}
      />
    </AdminLayout>
  );
}
