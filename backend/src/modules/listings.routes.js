import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { env } from '../config/env.js';
import { Listing } from '../models/Listing.js';
import { isSuspended, suspendedSellerIds } from '../models/User.js';
import { Order } from '../models/commerce.js';
import { WishlistItem } from '../models/assistance.js';
import { ReviewFlag } from '../models/platform.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { limiter, parse, wrap } from '../middleware/http.js';
import { sendListingAlerts } from '../services/alerts.js';
import { matchNewListing } from '../services/matching.js';
import { screenListing } from '../services/screening.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors.js';

const router = Router();
const PAGE_SIZE = 20;
const MAX_IMAGES = 8;

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: MAX_IMAGES } });

// Trust the file's first bytes, not the name or MIME type the browser sends.
function imageExtension(buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  return null;
}

router.post(
  '/images',
  limiter(30, 15),
  wrap(requireAuth, requireRole('seller')),
  upload.array('images', MAX_IMAGES),
  wrap(async (req, res) => {
    const files = req.files || [];
    if (!files.length) throw badRequest('No images were received.');
    const typed = files.map((file) => ({ file, ext: imageExtension(file.buffer) }));
    if (typed.some((t) => !t.ext)) throw badRequest('Only JPG and PNG image files are allowed.');

    const dir = path.join(env.uploadDir, 'listings');
    await fs.mkdir(dir, { recursive: true });
    const images = [];
    for (const { file, ext } of typed) {
      const key = crypto.randomBytes(12).toString('hex');
      const name = `${req.user._id}__${key}.${ext}`;
      await fs.writeFile(path.join(dir, name), file.buffer);
      images.push({ id: `img-${key}`, url: `/uploads/listings/${name}` });
    }
    res.status(201).json({ ok: true, images });
  })
);

const text = (max) => z.string().trim().max(max);
const listingSchema = z.object({
  title: text(150).min(5),
  category: text(80).min(1),
  brand: text(80).min(1),
  partNumber: text(60).default(''),
  oemNumbers: z.array(text(60)).max(10).default([]),
  condition: z.enum(['New', 'Used', 'Refurbished']),
  price: z.coerce.number().int().min(0).max(100_000_000),
  stock: z.coerce.number().int().min(0).max(100_000),
  warrantyMonths: z.coerce.number().int().min(0).max(120).default(0),
  description: text(4000).default(''),
  specs: z.record(z.string(), text(200)).default({}),
  images: z.array(z.object({ id: text(80), url: text(300) })).max(MAX_IMAGES).default([]),
  universal: z.boolean().default(false),
  declaredFitments: z
    .array(
      z.object({
        make: text(40),
        model: text(40),
        yearFrom: z.coerce.number().int(),
        yearTo: z.coerce.number().int(),
        variant: text(60).default('All'),
      })
    )
    .max(60)
    .default([]),
  isDraft: z.boolean().default(false),
});

// A change to any of these means the listing is screened for fraud again.
const contentKey = (l) =>
  JSON.stringify([l.title, l.category, l.brand, l.condition, l.price, l.description || '', Array.from(l.images || [], (i) => i.url)]);

const needsScreening = (existing, data) =>
  !existing || !['Published', 'Paused'].includes(existing.status) || contentKey(existing) !== contentKey(data);

/**
 * Status and review-queue entry for a submitted listing (BR-7, BR-19): low risk is published,
 * medium risk is published and queued, high risk or a failed check is held for an administrator.
 */
async function screenedStatus(existing, listing) {
  const screening = await screenListing(listing);
  const live = existing?.status === 'Paused' ? 'Paused' : 'Published';
  const moderated = ['Reject', 'Request Changes', 'Remove'].includes(existing?.moderationFeedback?.decision);

  if (!screening) {
    return { status: 'Held for review', riskLevel: 'Unscored', reasons: ['The fraud check could not run, so this needs a manual review.'] };
  }
  const { riskLevel, reasons } = screening;
  if (moderated || env.newListingPolicy === 'hold') {
    return { status: 'Held for review', riskLevel, reasons: reasons.length ? reasons : ['Waiting for an administrator to approve it.'] };
  }
  if (riskLevel === 'High') return { status: 'Held for review', riskLevel, reasons };
  return { status: live, riskLevel, reasons };
}

async function queueForReview(listing, reasons, riskLevel = 'Unscored') {
  const flag = (await ReviewFlag.findOne({ listingId: listing._id })) || new ReviewFlag({ listingId: listing._id });
  flag.set({ reviewStatus: 'Pending', reasons, riskLevel });
  await flag.save();
}

function checkImages(req, data, existing) {
  const own = `/uploads/listings/${req.user._id}__`;
  const kept = new Set(Array.from(existing?.images || [], (i) => i.url));
  if (data.images.some((i) => !kept.has(i.url) && !i.url.startsWith(own))) {
    throw badRequest('Listing images must be uploaded through the image uploader.');
  }
  if (data.isDraft) return;
  const minimum = data.condition === 'New' ? 1 : 3;
  if (data.images.length < minimum) throw badRequest(`${data.condition} parts need at least ${minimum} image(s).`);
}

async function saveListing(req, res, existing) {
  const data = parse(listingSchema, req.body);
  checkImages(req, data, existing);
  if (!data.isDraft && (!req.user.phone || !req.user.contactDetails)) {
    throw badRequest('Add your phone number and seller contact details in your profile first.', 'SELLER_PROFILE_INCOMPLETE');
  }
  if (!data.isDraft && data.price <= 0) throw badRequest('Selling price must be greater than PKR 0.');
  const { isDraft, ...fields } = data;
  const before = existing ? { price: existing.price, stock: existing.stock, status: existing.status } : null;
  const screen = !isDraft && needsScreening(existing, data);

  const listing = existing || new Listing({ sellerId: req.user._id });
  const kept = new Map(Array.from(existing?.images || [], (i) => [i.url, { hash: i.hash, addedAt: i.addedAt }]));
  listing.set({ ...fields, images: fields.images.map((i) => ({ ...i, ...kept.get(i.url) })) });

  let outcome = null;
  if (isDraft) listing.status = 'Draft';
  else if (screen) {
    outcome = await screenedStatus(existing && { status: before.status, moderationFeedback: existing.moderationFeedback }, listing);
    listing.status = outcome.status;
  }
  await listing.save();

  if (outcome) {
    if (outcome.status === 'Held for review' || outcome.riskLevel !== 'Low') {
      await queueForReview(listing, outcome.reasons, outcome.riskLevel);
    } else {
      await ReviewFlag.updateMany({ listingId: listing._id, reviewStatus: 'Pending' }, { reviewStatus: 'Cleared' });
    }
  }
  const status = listing.status;
  if (before) await sendListingAlerts(before, listing);
  if (status === 'Published' && before?.status !== 'Published') await matchNewListing(listing);
  res.status(existing ? 200 : 201).json({ ok: true, listing });
}

async function ownListing(req) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFound('Listing not found.');
  if (listing.sellerId !== req.user._id) throw forbidden('This listing belongs to another seller.');
  return listing;
}

/** Published and in stock, filtered, sorted, 20 per page. */
router.get(
  '/',
  wrap(async (req, res) => {
    const q = parse(
      z.object({
        q: text(100).optional(),
        category: text(80).optional(),
        brand: text(80).optional(),
        condition: z.enum(['New', 'Used', 'Refurbished']).optional(),
        minPrice: z.coerce.number().min(0).optional(),
        maxPrice: z.coerce.number().min(0).optional(),
        warranty: z.coerce.number().min(0).optional(),
        make: text(40).optional(),
        model: text(40).optional(),
        year: z.coerce.number().int().optional(),
        sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
        page: z.coerce.number().int().min(1).default(1),
      }),
      req.query
    );
    const filter = { status: 'Published', stock: { $gt: 0 }, sellerId: { $nin: await suspendedSellerIds() } };
    if (q.category) filter.category = q.category;
    if (q.brand) filter.brand = q.brand;
    if (q.condition) filter.condition = q.condition;
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      filter.price = {};
      if (q.minPrice !== undefined) filter.price.$gte = q.minPrice;
      if (q.maxPrice !== undefined) filter.price.$lte = q.maxPrice;
    }
    if (q.warranty !== undefined) filter.warrantyMonths = { $gte: q.warranty };
    const and = [];
    if (q.q) {
      const pattern = new RegExp(q.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      and.push({ $or: [{ title: pattern }, { brand: pattern }, { partNumber: pattern }] });
    }
    if (q.make && q.model) {
      const match = { make: q.make, model: q.model };
      if (q.year) Object.assign(match, { yearFrom: { $lte: q.year }, yearTo: { $gte: q.year } });
      and.push({ $or: [{ universal: true }, { declaredFitments: { $elemMatch: match } }] });
    }
    if (and.length) filter.$and = and;
    const sort = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 } }[q.sort];

    const [items, total] = await Promise.all([
      Listing.find(filter).sort(sort).skip((q.page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
      Listing.countDocuments(filter),
    ]);
    res.json({ items, total, page: q.page });
  })
);

router.get(
  '/:id',
  wrap(optionalAuth, async (req, res) => {
    const listing = await Listing.findById(req.params.id);
    const mayPreview = req.user && (req.user.roles.includes('administrator') || listing?.sellerId === req.user._id);
    const onSale = listing?.status === 'Published' && !(await isSuspended(listing.sellerId));
    if (!listing || (!onSale && !mayPreview)) throw notFound('Listing unavailable.');
    res.json(listing);
  })
);

const seller = wrap(requireAuth, requireRole('seller'));

router.post('/', seller, wrap(async (req, res) => saveListing(req, res, null)));

router.patch(
  '/:id',
  seller,
  wrap(async (req, res) => {
    const listing = await ownListing(req);
    if (listing.status === 'Removed') throw forbidden('This listing was removed by an administrator.');
    await saveListing(req, res, listing);
  })
);

router.post(
  '/:id/:action(pause|reactivate|resubmit)',
  seller,
  wrap(async (req, res) => {
    const listing = await ownListing(req);
    const rules = {
      pause: { from: ['Published'], to: 'Paused' },
      reactivate: { from: ['Paused'], to: 'Published' },
      resubmit: { from: ['Rejected', 'Held for review'], to: 'Held for review' },
    };
    const rule = rules[req.params.action];
    if (!rule.from.includes(listing.status)) {
      throw conflict(`A listing that is "${listing.status}" cannot be ${req.params.action}d.`, 'INVALID_TRANSITION');
    }
    const before = { price: listing.price, stock: listing.stock, status: listing.status };
    listing.status = rule.to;
    await listing.save();
    if (req.params.action === 'resubmit') await queueForReview(listing, ['Resubmitted by the seller for review.']);
    await sendListingAlerts(before, listing);
    res.json({ ok: true, listing });
  })
);

router.delete(
  '/:id',
  seller,
  wrap(async (req, res) => {
    const listing = await ownListing(req);
    if (listing.status === 'Removed') throw forbidden('Removed listings are kept for the record.');
    if (await Order.exists({ 'items.listingId': listing._id })) {
      throw conflict('This listing has orders and cannot be deleted. Pause it instead.', 'LISTING_HAS_ORDERS');
    }
    await Promise.all([
      listing.deleteOne(),
      WishlistItem.deleteMany({ listingId: listing._id }),
      ReviewFlag.deleteMany({ listingId: listing._id }),
    ]);
    res.json({ ok: true });
  })
);

export default router;
