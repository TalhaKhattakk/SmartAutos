import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Package,
  PlusCircle,
} from 'lucide-react';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/Badges';
import { formatDate, formatPKR } from '../../utils/formatters';

export function SellerDashboardPage() {
  const {
    currentUser,
    listings,
    orders,
    partRequests,
  } = useApp();

  const myListings = listings.filter((l) => l.sellerId === currentUser?.id);
  const publishedCount = myListings.filter((l) => l.status === 'Published' || l.status === 'Published (Queued for Review)').length;
  const reviewCount = myListings.filter((l) => l.status === 'Held for review' || l.status === 'Published (Queued for Review)').length;

  const myOrders = orders.filter((o) => o.sellerId === currentUser?.id);
  const pendingOrders = myOrders.filter((o) => ['Placed', 'Confirmed', 'Dispatched', 'Delivered'].includes(o.status)).length;

  const matchedRequests = partRequests.filter(
    (r) => r.status === 'Open' && r.matchedSellerIds?.includes(currentUser?.id)
  );

  const attentionListings = myListings.filter((l) =>
    ['Held for review', 'Rejected', 'Published (Queued for Review)'].includes(l.status) || l.stock === 0
  );

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Seller Dashboard</h1>
          </div>
          <Link to="/seller/listings/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            Add New Listing
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard title="Live Listings" value={publishedCount} icon={CheckCircle2} tone="success" />
          <StatCard title="Under Review" value={reviewCount} icon={AlertTriangle} tone="warning" />
          <StatCard title="Open Orders" value={pendingOrders} icon={Package} />
          <StatCard title="Part Requests" value={matchedRequests.length} icon={ClipboardList} />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Recent Orders */}
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#243447]">Recent Orders</h2>
              <Link to="/seller/orders" className="text-xs font-semibold text-[#28566A] hover:underline">
                Manage orders →
              </Link>
            </div>
            {myOrders.length === 0 ? (
              <p className="text-xs text-[#64748B]">No orders received yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DCE5EE] text-[#64748B]">
                      <th className="py-2">Order ID</th>
                      <th className="py-2">Date</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE5EE]">
                    {myOrders.slice(0, 5).map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-2.5 font-bold text-[#28566A]">
                          <Link to={`/seller/orders/${ord.id}`} className="hover:underline">{ord.id}</Link>
                        </td>
                        <td className="py-2.5 text-[#64748B]">{formatDate(ord.createdAt)}</td>
                        <td className="py-2.5 font-semibold text-[#243447]">{formatPKR(ord.total)}</td>
                        <td className="py-2.5"><StatusBadge status={ord.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Needs Your Attention */}
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#243447]">Needs Your Attention</h2>
              <Link to="/seller/listings" className="text-xs font-semibold text-[#28566A] hover:underline">
                All listings →
              </Link>
            </div>
            {attentionListings.length === 0 ? (
              <p className="text-xs text-[#64748B]">All listings are published and in stock.</p>
            ) : (
              <div className="space-y-2.5">
                {attentionListings.slice(0, 4).map((l) => (
                  <div key={l.id} className="flex items-center justify-between rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-3 text-xs">
                    <div className="min-w-0 pr-3">
                      <Link to={`/seller/listings/${l.id}`} className="truncate font-bold text-[#243447] hover:text-[#28566A]">
                        {l.title}
                      </Link>
                      <p className="text-[11px] text-[#64748B]">
                        Stock: {l.stock} • {formatPKR(l.price)}
                      </p>
                    </div>
                    <StatusBadge status={l.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </SellerLayout>
  );
}
