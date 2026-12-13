import { Router } from 'express';
import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';
import { Brand, Category, Fitment, Vehicle, VehicleModel, VehicleRequest } from '../models/catalogue.js';
import { Order, Review } from '../models/commerce.js';
import { PartRequest, RequestOffer, WishlistItem } from '../models/assistance.js';
import { AuditLog, Notification, ReviewFlag } from '../models/platform.js';
import { optionalAuth } from '../middleware/auth.js';
import { wrap } from '../middleware/http.js';

/**
 * One role-scoped snapshot that hydrates the React app. Everything private is filtered here,
 * on the server: a visitor only ever receives their own records.
 */
const router = Router();

const publicProfile = (u) => ({
  id: u._id,
  name: u.name,
  businessName: u.businessName,
  city: u.city,
  province: u.province,
  roles: u.roles,
  verified: u.verified,
  status: u.status,
  rating: u.rating,
  reviewCount: u.reviewCount,
  createdAt: u.createdAt,
});

const newest = { createdAt: -1 };

router.get(
  '/bootstrap',
  wrap(optionalAuth, async (req, res) => {
    const me = req.user?.verified ? req.user : null;
    const uid = me?._id;
    const isAdmin = Boolean(me?.roles.includes('administrator'));
    const isSeller = Boolean(me?.roles.includes('seller'));
    const mine = async (Model, filter) => (me ? Model.find(filter).sort(newest) : []);
    const adminOnly = async (query) => (isAdmin ? query() : []);

    // Independent queries start together: each round trip to a hosted database is slow.
    const requestsAndOffers = async () => {
      let filter = { buyerId: uid };
      if (isSeller) filter = { $or: [{ buyerId: uid }, { status: 'Open' }, { matchedSellerIds: uid }] };
      const requests = await mine(PartRequest, isAdmin ? {} : filter);
      const ownIds = requests.filter((r) => r.buyerId === uid).map((r) => r._id);
      const offers = await mine(RequestOffer, isAdmin ? {} : { $or: [{ sellerId: uid }, { requestId: { $in: ownIds } }] });
      return [requests, offers];
    };

    const [
      categories, brands, vehicleCatalogue, fitments, reviews, vehicles, wishlist, orders, notifications,
      [partRequests, requestOffers], suspended, fraudFlags, auditLogs, vehicleRequests,
    ] = await Promise.all([
      Category.find().sort({ createdAt: 1 }),
      Brand.find().sort({ createdAt: 1 }),
      VehicleModel.find().sort({ createdAt: 1 }),
      Fitment.find().sort({ createdAt: 1 }),
      Review.find().sort(newest),
      mine(Vehicle, { userId: uid }),
      mine(WishlistItem, { userId: uid }),
      mine(Order, isAdmin ? {} : { $or: [{ buyerId: uid }, { sellerId: uid }] }),
      mine(Notification, { userId: uid }),
      requestsAndOffers(),
      User.distinct('_id', { status: 'Suspended' }),
      adminOnly(() => ReviewFlag.find().sort(newest)),
      adminOnly(() => AuditLog.find().sort({ timestamp: -1 }).limit(500)),
      mine(VehicleRequest, isAdmin ? {} : { userId: uid }),
    ]);

    const referenced = [
      ...wishlist.map((w) => w.listingId),
      ...Array.from(me?.cart || [], (c) => c.listingId),
      ...orders.flatMap((o) => Array.from(o.items, (i) => i.listingId)),
      ...requestOffers.map((o) => o.listingId).filter(Boolean),
    ];
    const visible = [{ status: 'Published', sellerId: { $nin: suspended } }];
    if (me) visible.push({ sellerId: uid }, { _id: { $in: referenced } });
    const listings = await Listing.find(isAdmin ? {} : { $or: visible }).sort(newest);

    let users;
    if (isAdmin) {
      users = (await User.find().sort(newest)).map((u) => u.toJSON());
    } else {
      const ids = new Set([...listings, ...requestOffers, ...orders].map((r) => r.sellerId));
      ids.delete(uid);
      users = (await User.find({ _id: { $in: [...ids] } })).map(publicProfile);
      if (me) users.push(me.toJSON());
    }

    res.set('Cache-Control', 'no-store');
    res.json({
      currentUserId: uid || null,
      users,
      categories,
      brands,
      vehicleCatalogue,
      fitments,
      listings,
      reviews,
      vehicles,
      wishlist,
      orders,
      notifications,
      partRequests,
      requestOffers,
      fraudFlags,
      auditLogs,
      vehicleRequests,
      cart: Array.from(me?.cart || [], (c) => ({ listingId: c.listingId, quantity: c.quantity, priceSnapshot: c.priceSnapshot })),
    });
  })
);

export default router;
