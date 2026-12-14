import { Router } from 'express';
import { z } from 'zod';
import { Listing } from '../models/Listing.js';
import { isSuspended } from '../models/User.js';
import { Fitment } from '../models/catalogue.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { limiter, parse, wrap } from '../middleware/http.js';
import { callAi, logAi } from '../services/aiClient.js';
import { ApiError, notFound } from '../utils/errors.js';

const router = Router();
const text = (max) => z.string().trim().max(max);
const unavailable = () => new ApiError(503, 'AI_UNAVAILABLE', 'The compatibility check is unavailable right now.');

/** Catalogue records sharing a number with the part. Punctuation is ignored when matching. */
async function recordsFor({ partNumber, oemNumbers = [] }) {
  const key = (v) => (v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const numbers = new Set([partNumber, ...oemNumbers].map(key).filter(Boolean));
  if (!numbers.size) return [];
  const all = await Fitment.find({}, 'make model yearFrom yearTo variant partNumber oemNumber -_id').lean();
  return all.filter((f) => numbers.has(key(f.partNumber)) || numbers.has(key(f.oemNumber)));
}

router.post(
  '/check',
  limiter(60, 15),
  wrap(optionalAuth, async (req, res) => {
    const { listingId, vehicle } = parse(
      z.object({
        listingId: text(60).min(1),
        vehicle: z.object({
          make: text(40).min(1),
          model: text(40).min(1),
          year: z.coerce.number().int().min(1950).max(2100),
          variant: text(60).default(''),
        }),
      }),
      req.body
    );
    const listing = await Listing.findById(listingId).lean();
    const mayPreview = req.user && (req.user.roles.includes('administrator') || listing?.sellerId === req.user._id);
    const onSale = listing?.status === 'Published' && !(await isSuspended(listing.sellerId));
    if (!listing || (!onSale && !mayPreview)) throw notFound('Listing unavailable.');

    const started = Date.now();
    const part = { partNumber: listing.partNumber || '', oemNumbers: listing.oemNumbers || [] };
    let result;
    try {
      result = await callAi('/compatibility/check', { part, vehicle, fitments: await recordsFor(part) }, AbortSignal.timeout(3000));
    } catch (err) {
      console.error(`Compatibility check failed: ${err.message}`);
      throw unavailable();
    }
    await logAi({ service: 'compatibility', subjectId: listingId, input: vehicle, result, ms: Date.now() - started });
    res.json(result);
  })
);

/** Warns a seller whose declared fitment disagrees with the catalogue (FR-M4-04). */
router.post(
  '/validate',
  wrap(requireAuth, requireRole('seller')),
  wrap(async (req, res) => {
    const part = parse(
      z.object({
        partNumber: text(60).default(''),
        oemNumbers: z.array(text(60)).max(10).default([]),
        universal: z.boolean().default(false),
        declaredFitments: z
          .array(
            z.object({
              make: text(40),
              model: text(40),
              yearFrom: z.coerce.number().int().min(1950).max(2100),
              yearTo: z.coerce.number().int().min(1950).max(2100),
              variant: text(60).default('All'),
            })
          )
          .max(60)
          .default([]),
      }),
      req.body
    );
    const fitments = await recordsFor(part);
    try {
      const { warnings } = await callAi('/compatibility/validate', { part, fitments });
      res.json({ warnings, checked: fitments.length > 0 });
    } catch (err) {
      console.error(`Fitment validation failed: ${err.message}`);
      throw unavailable();
    }
  })
);

export default router;
