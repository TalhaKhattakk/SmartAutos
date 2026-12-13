import { Router } from 'express';
import { z } from 'zod';
import { Listing } from '../models/Listing.js';
import { PartRequest, RequestOffer, WishlistItem } from '../models/assistance.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { parse, wrap } from '../middleware/http.js';
import { findMatchingSellers } from '../services/matching.js';
import { notify } from '../services/notify.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';

/** Wishlist and part requests (M8, M9). */
const router = Router();
const text = (max) => z.string().trim().max(max);
const optionalAmount = z.preprocess((v) => (v === '' || v === null ? undefined : v), z.coerce.number().positive().optional());

router.post(
  '/wishlist/toggle',
  wrap(requireAuth, async (req, res) => {
    const { listingId } = parse(z.object({ listingId: text(60).min(1) }), req.body);
    const removed = await WishlistItem.findOneAndDelete({ userId: req.user._id, listingId });
    if (removed) return res.json({ ok: true, added: false });
    const listing = await Listing.findOne({ _id: listingId, status: 'Published' });
    if (!listing) throw notFound('Listing not found.');
    await WishlistItem.create({ userId: req.user._id, listingId, priceAtAdd: listing.price });
    res.status(201).json({ ok: true, added: true });
  })
);

router.patch(
  '/wishlist/:id',
  wrap(requireAuth, async (req, res) => {
    const data = parse(
      z.object({ alertsEnabled: z.boolean(), priceDropAlert: z.boolean(), stockAlert: z.boolean(), inApp: z.boolean(), email: z.boolean() }).partial(),
      req.body
    );
    const item = await WishlistItem.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, data, { returnDocument: 'after' });
    if (!item) throw notFound('Wishlist item not found.');
    res.json({ ok: true });
  })
);

router.post(
  '/requests',
  wrap(requireAuth, async (req, res) => {
    const data = parse(
      z.object({
        partName: text(150).min(3),
        partNumber: text(60).default(''),
        category: text(80).default(''),
        vehicle: z.object({ make: text(40).min(1), model: text(40).min(1), year: z.coerce.number().int(), variant: text(60).default('') }),
        preferredCondition: text(20).default('Any'),
        budget: optionalAmount,
        notes: text(1000).default(''),
      }),
      req.body
    );
    const request = new PartRequest({ ...data, buyerId: req.user._id, expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000) });
    request.matchedSellerIds = await findMatchingSellers(request);
    await request.save();
    for (const sellerId of request.matchedSellerIds) {
      // The seller learns what is wanted, never who is asking.
      await notify(sellerId, {
        type: 'request',
        title: `Matched Part Request: ${request._id}`,
        message: `A buyer requested "${data.partName}" for ${data.vehicle.make} ${data.vehicle.model} ${data.vehicle.year}.`,
        link: `/seller/requests/${request._id}`,
      });
    }
    res.status(201).json({ ok: true, request });
  })
);

router.post(
  '/requests/:id/offers',
  wrap(requireAuth, requireRole('seller'), async (req, res) => {
    const data = parse(
      z.object({
        responseType: z.enum(['Available', 'Not available']),
        listingId: text(60).nullable().optional(),
        offeredPrice: optionalAmount,
        offeredCondition: text(20).default(''),
        note: text(1000).default(''),
      }),
      req.body
    );
    const request = await PartRequest.findById(req.params.id);
    if (!request || request.status !== 'Open' || request.expiresAt < new Date()) {
      throw conflict('Cannot respond to a closed or expired request.');
    }
    if (request.buyerId === req.user._id) throw badRequest('You cannot respond to your own request.');
    if (data.responseType === 'Available') {
      const listing = await Listing.findOne({ _id: data.listingId || null, sellerId: req.user._id, status: 'Published' });
      if (!listing) throw badRequest('Choose one of your published listings to offer.');
    } else {
      data.listingId = null;
      data.offeredPrice = undefined;
    }
    const offer = await RequestOffer.create({
      ...data,
      requestId: request._id,
      sellerId: req.user._id,
      sellerBusinessName: req.user.businessName || req.user.name,
    });
    await notify(request.buyerId, {
      type: 'request',
      title: `Seller Response on ${request._id}`,
      message: `${offer.sellerBusinessName} responded "${data.responseType}" to your request for ${request.partName}.`,
      link: `/requests/${request._id}`,
    });
    res.status(201).json({ ok: true, offer });
  })
);

router.post(
  '/requests/:id/close',
  wrap(requireAuth, async (req, res) => {
    const request = await PartRequest.findOneAndUpdate({ _id: req.params.id, buyerId: req.user._id }, { status: 'Closed' });
    if (!request) throw notFound('Request not found.');
    res.json({ ok: true });
  })
);

export default router;
