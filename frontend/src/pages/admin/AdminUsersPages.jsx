import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { ConfirmModal, Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function AdminUsersPage() {
  const { currentUser, users, adminUpdateUserStatus, adminUpdateUserRoles, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [statusModal, setStatusModal] = useState(null);
  const [rolesModalUser, setRolesModalUser] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [roleReason, setRoleReason] = useState('');

  const filtered = useMemo(() => {
    return users
      .filter((u) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
        );
      })
      .filter((u) => (!roleFilter ? true : u.roles.includes(roleFilter)))
      .filter((u) => (!statusFilter ? true : u.status === statusFilter));
  }, [users, search, roleFilter, statusFilter]);

  const openRoleModal = (u) => {
    setRolesModalUser(u);
    setSelectedRoles([...u.roles]);
    setRoleReason('');
  };

  const handleSaveRoles = async (e) => {
    e.preventDefault();
    if (!selectedRoles.length) {
      addToast('User must have at least one role.', 'error');
      return;
    }
    const res = await adminUpdateUserRoles(rolesModalUser.id, selectedRoles, roleReason);
    if (!res.ok) return;
    setRolesModalUser(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface p-5">
          <h1 className="text-xl font-bold text-[#243447]">User Management</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Search, review user history, suspend/reactivate accounts with mandatory reasons, and manage assigned roles.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, or user ID..."
                className="input-field py-2 pl-9 text-xs"
              />
            </div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Roles</option>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="administrator">Administrator</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Account Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                  <th className="px-4 py-3">User ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Email &amp; Phone</th>
                  <th className="px-4 py-3">Roles</th>
                  <th className="px-4 py-3">Verified</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE]">
                {filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-4 py-3 font-mono text-[11px] text-[#28566A]">{u.id}</td>
                      <td className="px-4 py-3 font-bold text-[#243447]">
                        {u.name}
                        {isSelf && <span className="ml-1.5 rounded bg-[#E8F1FA] px-1.5 py-0.5 text-[10px] text-[#28566A]">You</span>}
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        <p>{u.email}</p>
                        <p className="text-[11px]">{u.phone || '—'}</p>
                      </td>
                      <td className="px-4 py-3 capitalize font-medium">{u.roles.join(', ')}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${u.verified ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {u.verified ? 'Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                      <td className="px-4 py-3 text-[#64748B]">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Link to={`/admin/users/${u.id}`} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]" title="View User & History">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button type="button" onClick={() => openRoleModal(u)} className="rounded p-1.5 text-[#243447] hover:bg-[#E8F1FA]" title="Manage Roles">
                            <Shield className="h-4 w-4" />
                          </button>
                          {!isSelf && u.status === 'Active' && (
                            <button
                              type="button"
                              onClick={() => setStatusModal({ user: u, nextStatus: 'Suspended' })}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50"
                              title="Suspend Account"
                            >
                              <UserX className="h-4 w-4" />
                            </button>
                          )}
                          {u.status === 'Suspended' && (
                            <button
                              type="button"
                              onClick={() => setStatusModal({ user: u, nextStatus: 'Active' })}
                              className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                              title="Reactivate Account"
                            >
                              <UserCheck className="h-4 w-4" />
                            </button>
                          )}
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
        open={Boolean(statusModal)}
        onClose={() => setStatusModal(null)}
        onConfirm={(reason) => {
          adminUpdateUserStatus(statusModal.user.id, statusModal.nextStatus, reason);
        }}
        title={statusModal?.nextStatus === 'Suspended' ? 'Suspend User Account' : 'Reactivate User Account'}
        message={`Provide an administrative reason for setting ${statusModal?.user?.name}'s account to ${statusModal?.nextStatus}. This action is recorded in the audit log and notifies the user.`}
        confirmLabel={statusModal?.nextStatus === 'Suspended' ? 'Suspend Account' : 'Reactivate Account'}
        danger={statusModal?.nextStatus === 'Suspended'}
        requireReason={true}
      />

      <Modal open={Boolean(rolesModalUser)} onClose={() => setRolesModalUser(null)} title={`Manage Roles — ${rolesModalUser?.name}`}>
        <form onSubmit={handleSaveRoles} className="space-y-4">
          <div className="space-y-2">
            {['buyer', 'seller', 'administrator'].map((role) => {
              const isSelfAdmin = rolesModalUser?.id === currentUser?.id && role === 'administrator';
              return (
                <label key={role} className="flex items-center gap-2 text-xs font-semibold capitalize text-[#243447]">
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(role)}
                    disabled={isSelfAdmin}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedRoles([...selectedRoles, role]);
                      else setSelectedRoles(selectedRoles.filter((r) => r !== role));
                    }}
                    className="accent-[#28566A]"
                  />
                  {role}
                  {isSelfAdmin && <span className="text-[11px] font-normal text-[#64748B]">(Cannot remove own admin role)</span>}
                </label>
              );
            })}
          </div>
          <div>
            <label className="label-text text-xs">Audit Reason *</label>
            <textarea
              rows={2}
              required
              value={roleReason}
              onChange={(e) => setRoleReason(e.target.value)}
              className="input-field"
              placeholder="Reason for role update..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRolesModalUser(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Roles</button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

export function AdminUserDetailPage() {
  const { id } = useParams();
  const { users, listings, orders } = useApp();
  const user = users.find((u) => u.id === id);

  if (!user) {
    return (
      <AdminLayout>
        <EmptyState title="User Not Found" actions={<Link to="/admin/users" className="btn-primary">Back to Users</Link>} />
      </AdminLayout>
    );
  }

  const userListings = listings.filter((l) => l.sellerId === user.id);
  const userOrders = orders.filter((o) => o.buyerId === user.id || o.sellerId === user.id);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#28566A]">{user.id}</p>
              <h1 className="mt-1 text-xl font-bold text-[#243447]">{user.name}</h1>
              <p className="text-xs text-[#64748B]">{user.email} • {user.phone || 'No phone'}</p>
              {user.businessName && <p className="mt-1 text-xs font-semibold text-[#243447]">Business: {user.businessName}</p>}
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={user.status} />
              <Link to="/admin/users" className="btn-secondary py-1.5 text-xs">Back to Users</Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-[#243447]">Seller Listings ({userListings.length})</h2>
            {userListings.length === 0 ? (
              <p className="text-xs text-[#64748B]">No listings created by this user.</p>
            ) : (
              <div className="space-y-2">
                {userListings.map((l) => (
                  <div key={l.id} className="flex items-center justify-between rounded-[8px] border border-[#DCE5EE] p-2.5 text-xs">
                    <span className="font-semibold text-[#243447]">{l.title}</span>
                    <StatusBadge status={l.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-5">
            <h2 className="mb-3 text-sm font-bold text-[#243447]">Order History ({userOrders.length})</h2>
            {userOrders.length === 0 ? (
              <p className="text-xs text-[#64748B]">No orders associated with this user.</p>
            ) : (
              <div className="space-y-2">
                {userOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-[8px] border border-[#DCE5EE] p-2.5 text-xs">
                    <div>
                      <p className="font-bold text-[#243447]">{o.id}</p>
                      <p className="text-[11px] text-[#64748B]">{formatPKR(o.total)}</p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
