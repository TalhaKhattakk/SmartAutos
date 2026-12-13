import { Router } from 'express';
import { z } from 'zod';
import { Listing } from '../models/Listing.js';
import { ROLES, User } from '../models/User.js';
import { Brand, Category, Fitment, VehicleModel, VehicleRequest } from '../models/catalogue.js';
import { ReviewFlag } from '../models/platform.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { parse, wrap } from '../middleware/http.js';
import { sendListingAlerts } from '../services/alerts.js';
import { audit } from '../services/audit.js';
import { matchNewListing } from '../services/matching.js';
import { notify } from '../services/notify.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';
import { aiHealth } from '../services/aiClient.js';

/** Administration. Every change here is written to the audit log. */
const router = Router();
router.use(wrap(requireAuth, requireRole('administrator')));

const text = (max) => z.string().trim().max(max);
const reasonText = text(500).min(1, 'A reason is required.');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.patch(
  '/users/:id/status',
  wrap(async (req, res) => {
    const { status, reason } = parse(z.object({ status: z.enum(['Active', 'Suspended']), reason: reasonText }), req.body);
    if (req.params.id === req.user._id && status === 'Suspended') throw badRequest('You cannot suspend your own administrator account.');
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
    if (!user) throw notFound('User not found.');
    await audit(req.user, status === 'Suspended' ? 'Account Suspended' : 'Account Reactivated', 'User', `${user._id} (${user.name})`, reason);
    await notify(user._id, {
      type: 'account',
      title: `Account Status Updated: ${status}`,
      message: `An administrator set your account status to ${status}. Reason: ${reason}`,
      link: '/account/profile',
    });
    res.json({ ok: true });
  })
);

router.patch(
  '/users/:id/roles',
  wrap(async (req, res) => {
    const { roles, reason } = parse(z.object({ roles: z.array(z.enum(ROLES)).min(1), reason: reasonText }), req.body);
    if (req.params.id === req.user._id && !roles.includes('administrator')) {
      throw badRequest('Administrators cannot remove their own administrator role.');
    }
    const user = await User.findById(req.params.id);
    if (!user) throw notFound('User not found.');
    user.roles = [...new Set(roles)];
    if (!user.roles.includes(user.activeRole)) user.activeRole = user.roles[0];
    await user.save();
    await audit(req.user, 'Roles Updated', 'User', `${user._id} (${user.name})`, `${reason} [Roles: ${user.roles.join(', ')}]`);
    await notify(user._id, {
      type: 'account',
      title: 'Account Roles Updated',
      message: `Your assigned roles were updated to: ${user.roles.join(', ')}. Reason: ${reason}`,
      link: '/account/profile',
    });
    res.json({ ok: true });
  })
);

router.get(
  '/ai-health',
  wrap(async (_req, res) => {
    res.json(await aiHealth());
  })
);

const DECISIONS = { Approve: 'Published', Reject: 'Rejected', 'Request Changes': 'Held for review', Remove: 'Removed' };

router.post(
  '/listings/:id/moderate',
  wrap(async (req, res) => {
    const { decision, reason } = parse(z.object({ decision: z.enum(Object.keys(DECISIONS)), reason: reasonText }), req.body);
    const listing = await Listing.findById(req.params.id);
    if (!listing) throw notFound('Listing not found.');
    if (listing.status === 'Draft') throw conflict('The seller has not submitted this draft yet.');
    const before = { price: listing.price, stock: listing.stock, status: listing.status };
    listing.status = DECISIONS[decision];
    listing.moderationFeedback = { decision, reason, reviewedAt: new Date().toISOString() };
    await listing.save();
    await ReviewFlag.updateMany({ listingId: listing._id }, { reviewStatus: decision });
    await audit(req.user, `Listing ${decision}`, 'Listing', `${listing._id} (${listing.title})`, reason);
    await notify(listing.sellerId, {
      type: 'moderation',
      title: `Moderation Decision: ${decision}`,
      message: `Your listing "${listing.title}" was marked "${listing.status}". Reason: ${reason}`,
      link: `/seller/listings/${listing._id}`,
    });
    if (listing.status === 'Published' && before.status !== 'Published') {
      await sendListingAlerts(before, listing);
      await matchNewListing(listing);
    }
    res.json({ ok: true });
  })
);

const slugify = (value) => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const year = z.coerce.number().int().min(1950).max(2100);
const inUse = (message) => conflict(message, 'IN_USE');

/** One definition per catalogue type; create, update and delete share the same handling. */
const catalogue = {
  'vehicle-models': {
    Model: VehicleModel,
    entity: 'VehicleModel',
    schema: z.object({ make: text(40).min(1), model: text(40).min(1), years: z.array(year).min(1), variants: z.array(text(60)).default([]) }),
    label: (d) => `${d.make} ${d.model}`,
    async guardDelete(doc) {
      const used = await Listing.exists({
        status: { $in: ['Published', 'Held for review'] },
        declaredFitments: { $elemMatch: { make: doc.make, model: doc.model } },
      });
      if (used) throw inUse(`Cannot delete ${doc.make} ${doc.model}: referenced by active listings.`);
    },
  },
  categories: {
    Model: Category,
    entity: 'Category',
    schema: z.object({ name: text(80).min(2), artworkKey: text(30).default('engine'), description: text(300).default('') }),
    label: (d) => d.name,
    prepare: (data) => ({ ...data, slug: slugify(data.name) }),
    // Listings and fitments refer to categories by name, so a rename has to follow through.
    async onRename(before, after) {
      await Listing.updateMany({ category: before.name }, { category: after.name });
      await Fitment.updateMany({ partCategory: before.name }, { partCategory: after.name });
    },
    async guardDelete(doc) {
      if (await Listing.exists({ category: doc.name, status: { $ne: 'Removed' } })) {
        throw inUse(`Cannot delete category "${doc.name}": used by active listings.`);
      }
    },
  },
  brands: {
    Model: Brand,
    entity: 'Brand',
    schema: z.object({ name: text(80).min(1), country: text(60).default('') }),
    label: (d) => d.name,
    async onRename(before, after) {
      await Listing.updateMany({ brand: before.name }, { brand: after.name });
    },
    async guardDelete(doc) {
      if (await Listing.exists({ brand: doc.name, status: { $ne: 'Removed' } })) {
        throw inUse(`Cannot delete brand "${doc.name}": used by active listings.`);
      }
    },
  },
  fitments: {
    Model: Fitment,
    entity: 'Fitment',
    schema: z.object({
      partCategory: text(80).min(1),
      partNumber: text(60).default(''),
      oemNumber: text(60).default(''),
      brand: text(80).default(''),
      make: text(40).min(1),
      model: text(40).min(1),
      yearFrom: year,
      yearTo: year,
      variant: text(60).default('All'),
      notes: text(300).default(''),
    }),
    label: (d) => `${d.partNumber} -> ${d.make} ${d.model}`,
    async guardDelete(doc) {
      if (doc.partNumber && (await Listing.exists({ partNumber: doc.partNumber, status: 'Published' }))) {
        throw inUse(`Cannot delete fitment ${doc.partNumber}: linked to a published listing.`);
      }
    },
  },
};

for (const [route, def] of Object.entries(catalogue)) {
  const read = (body) => {
    const data = parse(def.schema, body);
    return def.prepare ? def.prepare(data) : data;
  };

  router.post(
    `/${route}`,
    wrap(async (req, res) => {
      const doc = await def.Model.create(read(req.body));
      await audit(req.user, `${def.entity} Added`, def.entity, def.label(doc), 'Added catalogue entry');
      res.status(201).json({ ok: true, id: doc._id });
    })
  );

  router.put(
    `/${route}/:id`,
    wrap(async (req, res) => {
      const doc = await def.Model.findById(req.params.id);
      if (!doc) throw notFound();
      const before = doc.toObject();
      doc.set(read(req.body));
      await doc.save();
      if (def.onRename && before.name !== doc.name) await def.onRename(before, doc);
      await audit(req.user, `${def.entity} Updated`, def.entity, def.label(doc), 'Updated catalogue entry');
      res.json({ ok: true });
    })
  );

  router.delete(
    `/${route}/:id`,
    wrap(async (req, res) => {
      const doc = await def.Model.findById(req.params.id);
      if (!doc) throw notFound();
      await def.guardDelete(doc);
      await doc.deleteOne();
      await audit(req.user, `${def.entity} Deleted`, def.entity, def.label(doc), 'Removed unused catalogue entry');
      res.json({ ok: true });
    })
  );
}

router.post(
  '/vehicle-requests/:id/resolve',
  wrap(async (req, res) => {
    const { approve } = parse(z.object({ approve: z.boolean() }), req.body);
    const request = await VehicleRequest.findOneAndUpdate(
      { _id: req.params.id, status: 'Pending' },
      { status: approve ? 'Approved' : 'Declined' },
      { returnDocument: 'after' }
    );
    if (!request) throw notFound('Pending vehicle request not found.');
    if (approve) {
      const exact = (value) => new RegExp(`^${escapeRegex(value)}$`, 'i');
      const existing = await VehicleModel.findOne({ make: exact(request.make), model: exact(request.model) });
      if (existing) {
        existing.years = [...new Set([...existing.years, request.year])].sort();
        if (request.variant) existing.variants = [...new Set([...existing.variants, request.variant])];
        await existing.save();
      } else {
        await VehicleModel.create({
          make: request.make,
          model: request.model,
          years: [request.year],
          variants: request.variant ? [request.variant] : [],
        });
      }
    }
    await audit(
      req.user,
      approve ? 'Vehicle Request Approved' : 'Vehicle Request Declined',
      'VehicleCatalogue',
      `${request.make} ${request.model} ${request.year}`,
      'Processed buyer vehicle-addition request'
    );
    res.json({ ok: true });
  })
);

export default router;
