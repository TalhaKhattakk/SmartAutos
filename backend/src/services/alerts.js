import { WishlistItem } from '../models/assistance.js';
import { User } from '../models/User.js';
import { notify } from './notify.js';

/** Price-drop and back-in-stock alerts for wishlisted listings. */
export async function sendListingAlerts(before, after) {
  if (after.status !== 'Published') return;
  const priceDropped = after.price < before.price;
  const restocked = before.stock === 0 && after.stock > 0;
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
