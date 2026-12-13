import React, { useMemo, useState } from 'react';
import { Eye, FileText, Lock, Search } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { Modal } from '../../components/Modal';
import { Pagination } from '../../components/Pagination';
import { formatDateTime } from '../../utils/formatters';

export function AdminAuditLogPage() {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');
  const [adminFilter, setAdminFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [detailLog, setDetailLog] = useState(null);

  const pageSize = 10;

  const admins = useMemo(() => [...new Set(auditLogs.map((a) => a.adminName))], [auditLogs]);
  const actions = useMemo(() => [...new Set(auditLogs.map((a) => a.action))], [auditLogs]);

  const filtered = useMemo(() => {
    return auditLogs
      .filter((l) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          l.entityRef.toLowerCase().includes(q) ||
          l.reason.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q)
        );
      })
      .filter((l) => (!adminFilter ? true : l.adminName === adminFilter))
      .filter((l) => (!actionFilter ? true : l.action === actionFilter))
      .filter((l) => {
        const d = l.timestamp.slice(0, 10);
        if (fromDate && d < fromDate) return false;
        if (toDate && d > toDate) return false;
        return true;
      });
  }, [auditLogs, search, adminFilter, actionFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#28566A]" />
              <h1 className="text-xl font-bold text-[#243447]">Administrator Audit Log (Read-Only)</h1>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Append-only record of moderation decisions, account changes, catalogue updates, and AI status changes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-1 text-xs font-semibold text-[#243447]">
            <Lock className="h-3.5 w-3.5 text-[#28566A]" />
            Edit &amp; Delete Disabled
          </span>
        </div>

        <div className="card-surface grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search entity or reason..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>
          <select value={adminFilter} onChange={(e) => { setAdminFilter(e.target.value); setPage(1); }} className="input-field py-2 text-xs">
            <option value="">All Administrators</option>
            {admins.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }} className="input-field py-2 text-xs">
            <option value="">All Action Types</option>
            {actions.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="input-field py-2 text-xs" aria-label="From date" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="input-field py-2 text-xs" aria-label="To date" />
        </div>

        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                  <th className="px-4 py-3">Administrator</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Affected Entity</th>
                  <th className="px-4 py-3">Entity Reference</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE]">
                {paginated.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF8F3]/70">
                    <td className="px-4 py-3 font-semibold text-[#243447]">{log.adminName}</td>
                    <td className="px-4 py-3 font-bold text-[#28566A]">{log.action}</td>
                    <td className="px-4 py-3">{log.entityType}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#64748B]">{log.entityRef}</td>
                    <td className="max-w-[260px] truncate px-4 py-3 text-[#64748B]">{log.reason}</td>
                    <td className="px-4 py-3 text-[#64748B]">{formatDateTime(log.timestamp)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => setDetailLog(log)} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]" title="View Audit Entry">
                        <Eye className="h-4 w-4" />
                      </button>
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
      </div>

      <Modal open={Boolean(detailLog)} onClose={() => setDetailLog(null)} title="Audit Log Entry Details">
        {detailLog && (
          <div className="space-y-2.5 text-xs text-[#243447]">
            <p><strong>Log ID:</strong> <span className="font-mono">{detailLog.id}</span></p>
            <p><strong>Administrator:</strong> {detailLog.adminName} ({detailLog.adminId})</p>
            <p><strong>Action:</strong> {detailLog.action}</p>
            <p><strong>Affected Entity:</strong> {detailLog.entityType}</p>
            <p><strong>Entity Reference:</strong> {detailLog.entityRef}</p>
            <p><strong>Timestamp:</strong> {formatDateTime(detailLog.timestamp)}</p>
            <div className="rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] p-3">
              <strong>Recorded Reason:</strong>
              <p className="mt-1 text-[#64748B]">{detailLog.reason}</p>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
