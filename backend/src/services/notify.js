import { Notification } from '../models/platform.js';
import { User } from '../models/User.js';
import { sendEmail } from './email.js';

/** Save the in-app notification, then email according to the user's preferences. */
export async function notify(userId, { type, title, message, link }, channels = {}) {
  const user = await User.findById(userId).lean();
  if (!user) return;
  const prefs = user.notificationPrefs || {};
  if (type === 'order' && prefs.orderUpdates === false) return;
  const inApp = channels.inApp ?? prefs.inApp ?? true;
  const email = channels.email ?? prefs.email ?? false;
  if (inApp) await Notification.create({ userId, type, title, message, link });
  if (email) sendEmail(user.email, title, message);
}
