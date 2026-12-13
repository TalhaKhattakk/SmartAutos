import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  FileText,
  ListChecks,
  Package,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { StatCard } from '../../components/StatCard';
import { RiskIndicator, StatusBadge } from '../../components/Badges';
import { formatDate, formatDateTime, formatPKR } from '../../utils/formatters';

function StatsDashboardContent({ title, detailed = false }) {
  const {
    users,
    listings,
    orders,
    fraudFlags,
    auditLogs,
  } = useApp();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const inRange = (iso) => {
    if (!iso) return true;
    const d = iso.slice(0, 10);
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  };

  const filteredUsers = useMemo(() => users.filter((u) => inRange(u.createdAt)), [users, fromDate, toDate]);
  const filteredListings = useMemo(() => listings.filter((l) => inRange(l.createdAt)), [listings, fromDate, toDate]);
  const filteredOrders = useMemo(() => orders.filter((o) => inRange(o.createdAt)), [orders, fromDate, toDate]);
  const filteredFlags = useMemo(() => fraudFlags.filter((f) => inRange(f.createdAt)), [fraudFlags, fromDate, toDate]);

  const pendingFlags = filteredFlags.filter((f) => f.reviewStatus === 'Pending');

  const listingStatusCounts = useMemo(() => {
    const counts = {};
    filteredListings.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts);
  }, [filteredListings]);

  const orderStatusCounts = useMemo(() => {
    const counts = {};
    filteredOrders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts);
  }, [filteredOrders]);

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h1 className="text-xl font-bold text-[#243447]">{title}</h1>
        </div>

        {detailed && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="font-medium text-[#64748B]">From:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="input-field w-auto py-1.5 text-xs"
          />
          <label className="font-medium text-[#64748B]">To:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="input-field w-auto py-1.5 text-xs"
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => { setFromDate(''); setToDate(''); }}
              className="btn-secondary py-1.5 text-xs"
            >
              Clear
            </button>
          )}
        </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={filteredUsers.length} icon={Users} />
        <StatCard title="Total Listings" value={filteredListings.length} icon={ListChecks} tone="success" />
        <StatCard title="Total Orders" value={filteredOrders.length} icon={Package} />
        <StatCard
          title="To Review"
          value={pendingFlags.length}
          icon={ShieldAlert}
          tone="danger"
        />
      </div>

      {detailed && (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-sm font-bold text-[#243447]">Listing Status Breakdown</h2>
          {listingStatusCounts.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">No listings in selected date range.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {listingStatusCounts.map(([st, cnt]) => (
                <div key={st} className="flex items-center justify-between rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-xs">
                  <StatusBadge status={st} />
                  <span className="font-bold text-[#243447]">{cnt}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-5">
          <h2 className="text-sm font-bold text-[#243447]">Order Status Breakdown</h2>
          {orderStatusCounts.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">No orders in selected date range.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {orderStatusCounts.map(([st, cnt]) => (
                <div key={st} className="flex items-center justify-between rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-xs">
                  <StatusBadge status={st} />
                  <span className="font-bold text-[#243447]">{cnt}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      )}

      {!detailed && (
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#243447]">Pending Moderation Items</h2>
            <Link to="/admin/moderation" className="text-xs font-semibold text-[#28566A] hover:underline">
              Open Queue →
            </Link>
          </div>
          {pendingFlags.length === 0 ? (
            <p className="text-xs text-[#64748B]">No pending flagged listings.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingFlags.slice(0, 4).map((ff) => {
                const lst = listings.find((l) => l.id === ff.listingId);
                return (
                  <Link
                    key={ff.id}
                    to={`/admin/moderation/${ff.listingId}`}
                    className="flex items-center justify-between rounded-[10px] border border-[#DCE5EE] p-3 text-xs hover:bg-[#FAF8F3]"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-bold text-[#243447]">{lst?.title || ff.listingId}</p>
                      <p className="truncate text-[11px] text-[#64748B]">{ff.reasons[0]}</p>
                    </div>
                    <RiskIndicator level={ff.riskLevel} score={ff.fraudScore} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

      )}

      {detailed && (
      <div className="card-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#243447]">
            <FileText className="h-4 w-4 text-[#28566A]" />
            Recent Administrator Actions
          </h2>
          <Link to="/admin/audit-log" className="text-xs font-semibold text-[#28566A] hover:underline">
            Full Audit Log →
          </Link>
        </div>
        <div className="space-y-2">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#DCE5EE] px-3 py-2 text-xs">
              <div>
                <span className="font-bold text-[#243447]">{log.action}</span>{' '}
                <span className="text-[#64748B]">on {log.entityType}: {log.entityRef}</span>
              </div>
              <span className="text-[11px] text-[#64748B]">{formatDate(log.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

export function AdminOverviewPage() {
  return (
    <AdminLayout>
      <StatsDashboardContent
        title="Overview"
      />
    </AdminLayout>
  );
}

export function AdminReportsPage() {
  const { orders } = useApp();
  const totalVolume = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + Number(o.total || 0), 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <StatsDashboardContent
          title="Platform Reports & Statistics"
          detailed
        />
        <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-[#28566A]" />
            <div>
              <h2 className="text-base font-bold text-[#243447]">Order Gross Volume (Non-Cancelled)</h2>
              <p className="text-xs text-[#64748B]">Calculated strictly from active &amp; completed orders.</p>
            </div>
          </div>
          <p className="text-2xl font-extrabold text-[#243447]">{formatPKR(totalVolume)}</p>
        </div>
      </div>
    </AdminLayout>
  );
}
