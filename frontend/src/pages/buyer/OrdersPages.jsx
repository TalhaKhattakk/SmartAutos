import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Star, XCircle } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { OrderTimeline } from '../../components/OrderTimeline';
import { PartImage } from '../../components/PartImage';
import { RatingStars } from '../../components/RatingStars';
import { ConfirmModal, Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function OrdersListPage() {
  const { currentUser, orders } = useApp();
  const [statusFilter, setStatusFilter] = useState('');

  const myOrders = orders
    .filter((o) => o.buyerId === currentUser?.id)
    .filter((o) => (!statusFilter ? true : o.status === statusFilter));

  return (
    <BuyerPortalLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">My Orders</h1>
            <p className="mt-0.5 text-xs text-[#64748B]">Track order status, confirm delivery receipt, and rate completed items.</p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto py-2 text-xs"
            aria-label="Filter orders by status"
          >
            <option value="">All Statuses</option>
            {['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Completed', 'Cancelled'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {myOrders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders found"
            description="Orders you place will appear here with full status tracking."
            actions={<Link to="/shop" className="btn-primary">Shop Spare Parts</Link>}
          />
        ) : (
          <div className="space-y-4">
            {myOrders.map((order) => (
              <div key={order.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5EE] pb-3">
                  <div>
                    <p className="text-sm font-bold text-[#243447]">{order.id}</p>
                    <p className="text-xs text-[#64748B]">
                      Placed {formatDate(order.createdAt)} • {order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="text-sm font-extrabold text-[#243447]">{formatPKR(order.total)}</span>
                    <Link to={`/orders/${order.id}`} className="btn-secondary py-1.5 text-xs">
                      View Details
                    </Link>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {order.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-2.5 rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-xs">
                      <PartImage src={it.image} alt={it.title} className="h-10 w-10 rounded" />
                      <div>
                        <p className="font-semibold text-[#243447]">{it.title}</p>
                        <p className="text-[#64748B]">Qty: {it.quantity} × {formatPKR(it.unitPrice)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BuyerPortalLayout>
  );
}

export function OrderDetailsPage() {
  const { id } = useParams();
  const { currentUser, orders, users, reviews, updateOrderStatus, submitReview, addToast } = useApp();

  const order = orders.find((o) => o.id === id);
  const seller = order ? users.find((u) => u.id === order.sellerId) : null;

  const [cancelOpen, setCancelOpen] = useState(false);
  const [confirmReceiptOpen, setConfirmReceiptOpen] = useState(false);
  const [reviewModalItem, setReviewModalItem] = useState(null);
  const [reviewForm, setReviewForm] = useState({ productRating: 5, sellerRating: 5, comment: '', existingReviewId: null });

  if (!order || (order.buyerId !== currentUser?.id && !currentUser?.roles?.includes('administrator'))) {
    return (
      <BuyerPortalLayout>
        <EmptyState
          title="Order Not Found"
          description="You do not have access to this order or it does not exist."
          actions={<Link to="/orders" className="btn-primary">Back to My Orders</Link>}
        />
      </BuyerPortalLayout>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.status);
  const canConfirmReceipt = order.status === 'Delivered';
  const isCompleted = order.status === 'Completed';

  const openReviewModal = (item, existingRev) => {
    setReviewModalItem(item);
    setReviewForm({
      productRating: existingRev?.productRating || 5,
      sellerRating: existingRev?.sellerRating || 5,
      comment: existingRev?.comment || '',
      existingReviewId: existingRev?.id || null,
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      addToast('Please write a short review comment.', 'error');
      return;
    }
    const res = await submitReview({
      orderId: order.id,
      orderItemId: reviewModalItem.id,
      listingId: reviewModalItem.listingId,
      sellerId: order.sellerId,
      ...reviewForm,
    });
    if (!res.ok) return;
    setReviewModalItem(null);
  };

  return (
    <BuyerPortalLayout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5EE] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#28566A]">Order Reference</p>
              <h1 className="text-2xl font-extrabold text-[#243447]">{order.id}</h1>
              <p className="mt-1 text-xs text-[#64748B]">
                Placed on {formatDate(order.createdAt)} • Seller: <strong className="text-[#243447]">{seller?.businessName || seller?.name}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              {canCancel && (
                <button type="button" onClick={() => setCancelOpen(true)} className="btn-danger py-2 text-xs">
                  <XCircle className="h-3.5 w-3.5" /> Cancel Order
                </button>
              )}
              {canConfirmReceipt && (
                <button type="button" onClick={() => setConfirmReceiptOpen(true)} className="btn-primary py-2 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Receipt
                </button>
              )}
            </div>
          </div>

          <div className="mt-5">
            <h2 className="mb-3 text-sm font-bold text-[#243447]">Order Status Timeline</h2>
            <OrderTimeline status={order.status} timeline={order.timeline} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface p-5 lg:col-span-8">
            <h2 className="mb-4 text-base font-bold text-[#243447]">Ordered Items</h2>
            <div className="divide-y divide-[#DCE5EE]">
              {order.items.map((item) => {
                const existingRev = reviews.find((r) => r.orderItemId === item.id);
                return (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <PartImage src={item.image} alt={item.title} className="h-16 w-20 rounded-[8px] border border-[#DCE5EE]" />
                      <div>
                        <Link to={`/products/${item.listingId}`} className="text-sm font-bold text-[#243447] hover:text-[#28566A]">
                          {item.title}
                        </Link>
                        <p className="text-xs text-[#64748B]">
                          {item.brand} • {item.condition} • Qty: {item.quantity} × {formatPKR(item.unitPrice)}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-[#243447]">
                          Subtotal: {formatPKR(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>

                    {isCompleted && (
                      <div>
                        {existingRev ? (
                          <div className="text-right">
                            <RatingStars rating={existingRev.productRating} />
                            <button
                              type="button"
                              onClick={() => openReviewModal(item, existingRev)}
                              className="mt-1 block text-xs font-semibold text-[#28566A] hover:underline"
                            >
                              Edit Review
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewModal(item, null)}
                            className="btn-secondary py-1.5 text-xs"
                          >
                            <Star className="h-3.5 w-3.5 text-amber-500" /> Rate &amp; Review
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="card-surface p-5 text-xs">
              <h3 className="text-sm font-bold text-[#243447]">Delivery &amp; Payment</h3>
              <div className="mt-3 space-y-1.5 text-[#64748B]">
                <p><strong className="text-[#243447]">Recipient:</strong> {order.deliveryAddress?.recipientName}</p>
                <p><strong className="text-[#243447]">Phone:</strong> {order.deliveryAddress?.phone}</p>
                <p>
                  <strong className="text-[#243447]">Address:</strong> {order.deliveryAddress?.address}, {order.deliveryAddress?.city}, {order.deliveryAddress?.province}
                </p>
                <p className="pt-2"><strong className="text-[#243447]">Payment Method:</strong> {order.paymentMethod}</p>
                <p><strong className="text-[#243447]">Payment Status:</strong> {order.paymentStatus}</p>
                <p className="pt-2 text-base font-extrabold text-[#243447]">Total: {formatPKR(order.total)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => updateOrderStatus(order.id, 'Cancelled', 'buyer', 'Cancelled by buyer')}
        title="Cancel Order"
        message="Are you sure you want to cancel this order? Ordered stock will be restored to the seller."
        confirmLabel="Cancel Order"
        danger={true}
      />

      <ConfirmModal
        open={confirmReceiptOpen}
        onClose={() => setConfirmReceiptOpen(false)}
        onConfirm={() => updateOrderStatus(order.id, 'Completed', 'buyer', 'Receipt confirmed by buyer')}
        title="Confirm Delivery Receipt"
        message="Confirming receipt marks this order as Completed and enables product & seller reviews."
        confirmLabel="Confirm Receipt"
      />

      <Modal
        open={Boolean(reviewModalItem)}
        onClose={() => setReviewModalItem(null)}
        title={reviewForm.existingReviewId ? 'Edit Your Review' : 'Rate & Review Order Item'}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <p className="text-xs font-semibold text-[#243447]">{reviewModalItem?.title}</p>
          <div>
            <label className="label-text text-xs">Product Rating *</label>
            <RatingStars
              rating={reviewForm.productRating}
              size="lg"
              interactive={true}
              onChange={(val) => setReviewForm({ ...reviewForm, productRating: val })}
            />
          </div>
          <div>
            <label className="label-text text-xs">Seller Service Rating *</label>
            <RatingStars
              rating={reviewForm.sellerRating}
              size="lg"
              interactive={true}
              onChange={(val) => setReviewForm({ ...reviewForm, sellerRating: val })}
            />
          </div>
          <div>
            <label className="label-text text-xs">Written Review *</label>
            <textarea
              rows={3}
              required
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="input-field"
              placeholder="Share part fitment accuracy, condition match, and delivery experience..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewModalItem(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Submit Review</button>
          </div>
        </form>
      </Modal>
    </BuyerPortalLayout>
  );
}

export function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const orderIds = location.state?.orderIds || [id];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="card-surface p-8">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#243447]">Order Placed Successfully!</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Your order has been created with status <strong>Placed</strong> and the seller has been notified.
          </p>
          <div className="mt-4 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4 text-xs">
            <p className="font-semibold text-[#243447]">Order ID(s):</p>
            <p className="mt-1 font-mono font-bold text-[#28566A]">{orderIds.join(', ')}</p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/orders/${id}`} className="btn-primary">View Order Details</Link>
            <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
