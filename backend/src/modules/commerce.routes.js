import { Router } from 'express';
import { z } from 'zod';
import { withTransaction } from '../config/db.js';
import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';
import { Order, ORDER_STATUSES, Payment, Review } from '../models/commerce.js';
import { requireAuth } from '../middleware/auth.js';
import { parse, wrap } from '../middleware/http.js';
import { sendListingAlerts } from '../services/alerts.js';
import { notify } from '../services/notify.js';
import { ApiError, badRequest, conflict, forbidden, notFound } from '../utils/errors.js';

/** Cart, sandbox payment, orders and reviews. */
const router = Router();
const text = (max) => z.string().trim().max(max);
const cartItem = z.object({
  listingId: text(60).min(1),
  quantity: z.coerce.number().int().min(1).max(1000),
  priceSnapshot: z.coerce.number().min(0),
});

router.put(
  '/cart',
  wrap(requireAuth, async (req, res) => {
    const { items } = parse(z.object({ items: z.array(cartItem).max(50) }), req.body);
    req.user.cart = items;
    await req.user.save();
    res.json({ ok: true });
  })
);

// Stand-in for an external sandbox gateway: no card data is collected and no money moves.
router.post(
  '/payments/sessions',
  wrap(requireAuth, async (req, res) => {
    const { amount } = parse(z.object({ amount: z.coerce.number().positive() }), req.body);
    const payment = await Payment.create({ buyerId: req.user._id, amount });
    res.status(201).json({ ok: true, paymentId: payment._id });
  })
);

router.post(
  '/payments/:id/confirm',
  wrap(requireAuth, async (req, res) => {
    const { outcome } = parse(z.object({ outcome: z.enum(['success', 'failure']) }), req.body);
    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, buyerId: req.user._id, status: 'Pending' },
      { status: outcome === 'success' ? 'Paid' : 'Failed' },
      { returnDocument: 'after' }
    );
    if (!payment) throw notFound('Payment session not found.');
    res.json({ ok: true, status: payment.status });
  })
);

const orderSchema = z.object({
  items: z.array(cartItem).min(1, 'Your cart is empty.').max(50),
  paymentMethod: z.enum(['Cash on Delivery', 'Online Payment (Sandbox)']),
  paymentId: text(60).optional(),
  deliveryAddress: z.object({
    recipientName: text(80).min(2),
    phone: text(20).min(7),
    address: text(200).min(5),
    city: text(60).min(2),
    province: text(60).default(''),
    postalCode: text(12).default(''),
  }),
});

async function explainUnavailable(item, session) {
  const listing = await Listing.findById(item.listingId).session(session);
  if (!listing || listing.status !== 'Published') {
    return new ApiError(409, 'UNAVAILABLE', `"${listing?.title || item.listingId}" is no longer available.`);
  }
  if (listing.stock < item.quantity) {
    return new ApiError(409, 'STOCK_CHANGED', `Only ${listing.stock} unit(s) left for "${listing.title}". Please adjust your quantity.`);
  }
  return new ApiError(409, 'PRICE_CHANGED', `Price for "${listing.title}" changed to PKR ${listing.price.toLocaleString()}. Review your cart before confirming.`);
}

router.post(
  '/orders',
  wrap(requireAuth, async (req, res) => {
    const data = parse(orderSchema, req.body);
    if (new Set(data.items.map((i) => i.listingId)).size !== data.items.length) throw badRequest('Each part may appear once in an order.');
    const online = data.paymentMethod === 'Online Payment (Sandbox)';

    // Stock check and decrement are one atomic step, so two buyers cannot take the same last unit.
    const orders = await withTransaction(async (session) => {
      const bySeller = new Map();
      let grandTotal = 0;
      for (const item of data.items) {
        const listing = await Listing.findOneAndUpdate(
          { _id: item.listingId, status: 'Published', stock: { $gte: item.quantity }, price: item.priceSnapshot },
          { $inc: { stock: -item.quantity } },
          { returnDocument: 'after', session }
        );
        if (!listing) throw await explainUnavailable(item, session);
        if (listing.sellerId === req.user._id) throw badRequest('You cannot order your own listing.');
        const sellerAccount = await User.findById(listing.sellerId).session(session);
        if (!sellerAccount || sellerAccount.status === 'Suspended') {
          throw new ApiError(409, 'UNAVAILABLE', `"${listing.title}" is no longer available.`);
        }
        const lines = bySeller.get(listing.sellerId) || [];
        lines.push({
          id: `oi-${listing._id}-${Date.now().toString(36)}`,
          listingId: listing._id,
          title: listing.title,
          brand: listing.brand,
          condition: listing.condition,
          quantity: item.quantity,
          unitPrice: listing.price,
          image: listing.images[0]?.url,
        });
        bySeller.set(listing.sellerId, lines);
        grandTotal += listing.price * item.quantity;
      }

      if (online) {
        const payment = await Payment.findOneAndUpdate(
          { _id: data.paymentId || null, buyerId: req.user._id, status: 'Paid', amount: grandTotal },
          { status: 'Used' },
          { session }
        );
        if (!payment) throw new ApiError(402, 'PAYMENT_REQUIRED', 'Payment was not completed for this order total.');
      }

      const docs = [...bySeller].map(([sellerId, items]) => ({
        buyerId: req.user._id,
        sellerId,
        items,
        total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
        paymentMethod: data.paymentMethod,
        paymentStatus: online ? 'Paid (Sandbox)' : 'Pending COD',
        paymentId: online ? data.paymentId : undefined,
        deliveryAddress: data.deliveryAddress,
        status: 'Placed',
        timeline: [{ status: 'Placed', timestamp: new Date(), note: `Order placed via ${data.paymentMethod}` }],
      }));
      const created = await Order.create(docs, { session, ordered: true });

      const ordered = data.items.map((i) => i.listingId);
      await User.updateOne({ _id: req.user._id }, { $pull: { cart: { listingId: { $in: ordered } } } }, { session });
      return created;
    });

    for (const order of orders) {
      await notify(order.sellerId, {
        type: 'order',
        title: `New Order Received: ${order._id}`,
        message: `You received a new order worth PKR ${order.total.toLocaleString()} (${order.items.length} item(s)).`,
        link: `/seller/orders/${order._id}`,
      });
    }
    await notify(req.user._id, {
      type: 'order',
      title: `Order Placed (${orders.map((o) => o._id).join(', ')})`,
      message: 'Your order has been placed and is awaiting seller confirmation.',
      link: `/orders/${orders[0]._id}`,
    });
    res.status(201).json({ ok: true, orders });
  })
);

const TRANSITIONS = {
  seller: { Placed: ['Confirmed', 'Cancelled'], Confirmed: ['Dispatched'], Dispatched: ['Delivered'] },
  buyer: { Placed: ['Cancelled'], Confirmed: ['Cancelled'], Delivered: ['Completed'] },
};

router.patch(
  '/orders/:id/status',
  wrap(requireAuth, async (req, res) => {
    const { status, reason } = parse(z.object({ status: z.enum(ORDER_STATUSES), reason: text(300).default('') }), req.body);
    const order = await Order.findById(req.params.id);
    if (!order) throw notFound('Order not found.');
    const actor = order.sellerId === req.user._id ? 'seller' : order.buyerId === req.user._id ? 'buyer' : null;
    if (!actor) throw forbidden();
    if (!(TRANSITIONS[actor][order.status] || []).includes(status)) {
      throw conflict(`Invalid status transition from ${order.status} to ${status}.`, 'INVALID_TRANSITION');
    }

    const restocked = await withTransaction(async (session) => {
      const set = { status };
      if (status === 'Completed' && order.paymentMethod === 'Cash on Delivery') set.paymentStatus = 'Paid on Delivery';
      // Matching on the old status stops two parallel requests from both applying (and restocking twice).
      const updated = await Order.findOneAndUpdate(
        { _id: order._id, status: order.status },
        { $set: set, $push: { timeline: { status, timestamp: new Date(), note: reason || `Updated to ${status} by ${actor}` } } },
        { session, returnDocument: 'after' }
      );
      if (!updated) throw conflict('This order was just updated. Refresh and try again.');
      const changes = [];
      if (status === 'Cancelled') {
        for (const item of order.items) {
          const listing = await Listing.findByIdAndUpdate(item.listingId, { $inc: { stock: item.quantity } }, { session, returnDocument: 'after' });
          if (listing) changes.push([{ price: listing.price, stock: listing.stock - item.quantity, status: listing.status }, listing]);
        }
      }
      return changes;
    });

    for (const [before, after] of restocked) await sendListingAlerts(before, after);
    const toBuyer = actor === 'seller';
    await notify(toBuyer ? order.buyerId : order.sellerId, {
      type: 'order',
      title: `Order ${order._id} ${status}`,
      message: `Order ${order._id} status changed from ${order.status} to ${status}.`,
      link: toBuyer ? `/orders/${order._id}` : `/seller/orders/${order._id}`,
    });
    res.json({ ok: true });
  })
);

const rating = z.coerce.number().int().min(1).max(5);

async function updateRating(sellerId) {
  const [summary] = await Review.aggregate([
    { $match: { sellerId } },
    { $group: { _id: null, rating: { $avg: '$sellerRating' }, count: { $sum: 1 } } },
  ]);
  await User.updateOne({ _id: sellerId }, { rating: Math.round((summary?.rating || 0) * 10) / 10, reviewCount: summary?.count || 0 });
}

router.post(
  '/reviews',
  wrap(requireAuth, async (req, res) => {
    const data = parse(
      z.object({ orderId: text(60), orderItemId: text(100), productRating: rating, sellerRating: rating, comment: text(1000).default('') }),
      req.body
    );
    const order = await Order.findOne({ _id: data.orderId, buyerId: req.user._id });
    if (!order || order.status !== 'Completed') throw forbidden('Only completed orders can be reviewed.');
    const item = order.items.find((i) => i.id === data.orderItemId);
    if (!item) throw notFound('Order item not found.');
    if (await Review.exists({ orderId: order._id, orderItemId: item.id })) {
      throw conflict('You have already reviewed this order item.');
    }
    const review = await Review.create({
      ...data,
      listingId: item.listingId,
      sellerId: order.sellerId,
      buyerId: req.user._id,
      buyerName: req.user.name,
    });
    await updateRating(order.sellerId);
    res.status(201).json({ ok: true, review });
  })
);

router.patch(
  '/reviews/:id',
  wrap(requireAuth, async (req, res) => {
    const data = parse(z.object({ productRating: rating, sellerRating: rating, comment: text(1000).default('') }), req.body);
    const review = await Review.findOneAndUpdate({ _id: req.params.id, buyerId: req.user._id }, data, { returnDocument: 'after' });
    if (!review) throw notFound('Review not found.');
    await updateRating(review.sellerId);
    res.json({ ok: true, review });
  })
);

export default router;
