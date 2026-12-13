import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck, XCircle } from 'lucide-react';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { OrderTimeline } from '../../components/OrderTimeline';
import { PartImage } from '../../components/PartImage';
import { ConfirmModal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function SellerOrdersPage() {
  const { currentUser, orders } = useApp();
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const myOrders = useMemo(() => {
    return orders
      .filter((o) => o.sellerId === currentUser?.id)
      .filter((o) => (!statusFilter ? true : o.status === statusFilter))
      .filter((o) => (!dateFilter ? true : o.createdAt.slice(0, 10) >= dateFilter));
  }, [orders, currentUser, statusFilter, dateFilter]);

  return (
    <SellerLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Seller Orders</h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Confirm, dispatch, and mark orders delivered. Buyers confirm final receipt.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto py-2 text-xs"
            >
              <option value="">All Statuses</option>
              {['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Completed', 'Cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field w-auto py-2 text-xs"
              aria-label="Filter orders from date"
            />
          </div>
        </div>

        {myOrders.length === 0 ? (
          <EmptyState icon={Package} title="No orders found" description="Orders containing your listings will appear here." />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE5EE]">
                  {myOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAF8F3]/70">
                      <td className="px-4 py-3 font-bold text-[#28566A]">{o.id}</td>
                      <td className="px-4 py-3 text-[#64748B]">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-3">{o.items.map((i) => `${i.title} (×${i.quantity})`).join(', ')}</td>
                      <td className="px-4 py-3 text-[#64748B]">{o.paymentMethod}</td>
                      <td className="px-4 py-3 font-bold">{formatPKR(o.total)}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-4 py-3">
                        <Link to={`/seller/orders/${o.id}`} className="btn-secondary py-1.5 text-xs">Manage</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
}

export function SellerOrderDetailPage() {
  const { id } = useParams();
  const { currentUser, orders, updateOrderStatus } = useApp();
  const [declineOpen, setDeclineOpen] = useState(false);

  const order = orders.find((o) => o.id === id && o.sellerId === currentUser?.id);

  if (!order) {
    return (
      <SellerLayout>
        <EmptyState
          title="Order Not Found"
          description="You can only view orders that include your items."
          actions={<Link to="/seller/orders" className="btn-primary">Back to Orders</Link>}
        />
      </SellerLayout>
    );
  }

  return (
    <SellerLayout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5EE] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#28566A]">Seller Fulfillment</p>
              <h1 className="text-2xl font-extrabold text-[#243447]">{order.id}</h1>
              <p className="mt-1 text-xs text-[#64748B]">
                Ordered {formatDate(order.createdAt)} • {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              {order.status === 'Placed' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(order.id, 'Confirmed', 'seller', 'Confirmed by seller')}
                    className="btn-primary py-2 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeclineOpen(true)}
                    className="btn-danger py-2 text-xs"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Decline Order
                  </button>
                </>
              )}
              {order.status === 'Confirmed' && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(order.id, 'Dispatched', 'seller', 'Dispatched by seller')}
                  className="btn-primary py-2 text-xs"
                >
                  <Truck className="h-3.5 w-3.5" /> Mark as Dispatched
                </button>
              )}
              {order.status === 'Dispatched' && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(order.id, 'Delivered', 'seller', 'Marked delivered by seller')}
                  className="btn-primary py-2 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Delivered
                </button>
              )}
            </div>
          </div>

          <div className="mt-5">
            <OrderTimeline status={order.status} timeline={order.timeline} />
          </div>
          {order.status === 'Delivered' && (
            <p className="mt-3 text-xs font-medium text-[#28566A]">
              Awaiting buyer receipt confirmation to move status from Delivered to Completed.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface p-5 lg:col-span-7">
            <h2 className="mb-3 text-sm font-bold text-[#243447]">Order Line Items</h2>
            <div className="divide-y divide-[#DCE5EE]">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="flex items-center gap-3">
                    <PartImage src={it.image} alt={it.title} className="h-12 w-14 rounded border border-[#DCE5EE]" />
                    <div>
                      <p className="font-bold text-[#243447]">{it.title}</p>
                      <p className="text-[#64748B]">Qty: {it.quantity} × {formatPKR(it.unitPrice)} (purchase-time price)</p>
                    </div>
                  </div>
                  <p className="font-bold text-[#243447]">{formatPKR(it.unitPrice * it.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-[#DCE5EE] pt-3 text-sm font-extrabold text-[#243447]">
              <span>Order Total</span>
              <span>{formatPKR(order.total)}</span>
            </div>
          </div>

          <div className="card-surface p-5 text-xs lg:col-span-5">
            <h2 className="text-sm font-bold text-[#243447]">Buyer Delivery Details (Fulfillment Only)</h2>
            <div className="mt-3 space-y-1.5 text-[#64748B]">
              <p><strong className="text-[#243447]">Recipient:</strong> {order.deliveryAddress?.recipientName}</p>
              <p><strong className="text-[#243447]">Phone:</strong> {order.deliveryAddress?.phone}</p>
              <p><strong className="text-[#243447]">Address:</strong> {order.deliveryAddress?.address}</p>
              <p><strong className="text-[#243447]">City / Province:</strong> {order.deliveryAddress?.city}, {order.deliveryAddress?.province}</p>
              {order.deliveryAddress?.postalCode && (
                <p><strong className="text-[#243447]">Postal Code:</strong> {order.deliveryAddress.postalCode}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        onConfirm={(reason) => updateOrderStatus(order.id, 'Cancelled', 'seller', reason || 'Declined by seller')}
        title="Decline Placed Order"
        message="Declining this order cancels it and restores item stock. Please provide a brief reason for the buyer."
        confirmLabel="Decline Order"
        danger={true}
        requireReason={true}
      />
    </SellerLayout>
  );
}
