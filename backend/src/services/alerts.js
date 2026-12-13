import { WishlistItem } from '../models/assistance.js';
import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';
import { notify } from './notify.js';

/**
 * Price-drop and back-in-stock alerts for wishlisted listings. Call after any change to a listing,
 * with its price, stock and status from before the change.
 *
 * Nothing is sent while a listing is off sale (held, paused and so on). The price and stock buyers
 * last saw are kept until it returns, so changes made in the meantime are announced then.
 */
export async function sendListingAlerts(before, after) {
  const wasLive = before.status === 'Published';
  if (after.status !== 'Published') {
    if (wasLive) await Listing.updateOne({ _id: after._id }, { lastLive: { price: before.price, stock: before.stock } });
    return;
  }

  let seen = before;
  if (!wasLive && after.lastLive) {
    seen = after.lastLive;
    await Listing.updateOne({ _id: after._id }, { $unset: { lastLive: 1 } });
  }
  const priceDropped = after.price < seen.price;
  const restocked = seen.stock === 0 && after.stock > 0;
  if (!priceDropped && !restocked) return;

  const wishes = await WishlistItem.find({ listingId: after._id, alertsEnabled: true }).lean();
  for (const wish of wishes) {
    const user = await User.findById(wish.userId).lean();
    if (!user) continue;
    const channels = { inApp: wish.inApp, email: wish.email && user.notificationPrefs?.email !== false };
    const link = `/products/${after._id}`;
    if (priceDropped && after.price < wish.priceAtAdd && wish.priceDropAlert && user.notificationPrefs?.priceDrops !== false) {
      await notify(
        wish.userId,
        {
          type: 'alert',
          title: 'Price Drop Alert',
          message: `${after.title} dropped from PKR ${wish.priceAtAdd.toLocaleString()} to PKR ${after.price.toLocaleString()}.`,
          link,
        },
        channels
      );
    }
    if (restocked && wish.stockAlert && user.notificationPrefs?.stockAlerts !== false) {
      await notify(
        wish.userId,
        { type: 'alert', title: 'Back in Stock', message: `${after.title} is back in stock (${after.stock} available).`, link },
        channels
      );
    }
  }
}
