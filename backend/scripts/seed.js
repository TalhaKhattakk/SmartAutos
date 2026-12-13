/**
 * Loads the demonstration data into MongoDB.
 *   npm run seed            only into an empty database
 *   npm run seed -- --reset deletes everything first
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { assertEnv, env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { Brand, Category, Fitment, Vehicle, VehicleModel, VehicleRequest } from '../src/models/catalogue.js';
import { Listing } from '../src/models/Listing.js';
import { Order, Review } from '../src/models/commerce.js';
import { PartRequest, RequestOffer, WishlistItem } from '../src/models/assistance.js';
import { AuditLog, Notification, ReviewFlag } from '../src/models/platform.js';
import * as data from '../seed/data.js';

export const DEMO_PASSWORD = 'Demo@1234';

const rename = ({ id, ...rest }) => ({ _id: id, ...rest });

/** The demo artwork is inline SVG; write each picture to disk so the database stores short URLs. */
async function makeImageStore() {
  const dir = path.join(env.uploadDir, 'seed');
  await fs.mkdir(dir, { recursive: true });
  const saved = new Map();
  return async (dataUrl) => {
    if (!dataUrl?.startsWith('data:image/svg+xml')) return dataUrl;
    if (!saved.has(dataUrl)) {
      const name = `part-${saved.size + 1}.svg`;
      await fs.writeFile(path.join(dir, name), decodeURIComponent(dataUrl.slice(dataUrl.indexOf(',') + 1)));
      saved.set(dataUrl, `/uploads/seed/${name}`);
    }
    return saved.get(dataUrl);
  };
}

export async function seedDatabase({ rounds = 12 } = {}) {
  const store = await makeImageStore();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, rounds);

  const reviews = data.INITIAL_REVIEWS.map((r) => ({
    ...rename(r),
    comment: r.comment.replace(/ Pad thickness matched.*$/, ''),
  }));
  const users = data.INITIAL_USERS.map((u) => {
    const own = reviews.filter((r) => r.sellerId === u.id);
    return {
      ...rename(u),
      passwordHash,
      lockedUntil: null,
      reviewCount: own.length,
      rating: own.length ? own.reduce((sum, r) => sum + r.sellerRating, 0) / own.length : 0,
    };
  });

  const listings = [];
  for (const source of data.INITIAL_LISTINGS) {
    const images = [];
    for (const image of source.images) images.push({ id: image.id, url: await store(image.url) });
    const status = source.status.startsWith('Published') ? 'Published' : source.status;
    listings.push({ ...rename(source), images, status });
  }

  const orders = [];
  for (const order of data.INITIAL_ORDERS) {
    const items = [];
    for (const item of order.items) items.push({ ...item, image: await store(item.image) });
    orders.push({ ...rename(order), items });
  }

  await User.create(users);
  await Category.create(data.INITIAL_CATEGORIES.map(rename));
  await Brand.create(data.INITIAL_BRANDS.map(rename));
  await VehicleModel.create(data.INITIAL_VEHICLE_CATALOGUE.map(rename));
  await Fitment.create(data.INITIAL_FITMENTS.map(rename));
  await Vehicle.create(data.INITIAL_VEHICLES.map(rename));
  await VehicleRequest.create(data.INITIAL_VEHICLE_REQUESTS.map(rename));
  await Listing.create(listings);
  await Order.create(orders);
  await Review.create(reviews);
  await WishlistItem.create(data.INITIAL_WISHLIST.map(rename));
  await PartRequest.create(data.INITIAL_PART_REQUESTS.map(rename));
  await RequestOffer.create(data.INITIAL_REQUEST_OFFERS.map(rename));
  await ReviewFlag.create(
    listings
      .filter((l) => l.status === 'Held for review')
      .map((l) => ({ listingId: l._id, reasons: ['Awaiting manual review. Automatic fraud detection is coming soon.'] }))
  );
  await Notification.create(
    data.INITIAL_NOTIFICATIONS.map((n) => ({ ...rename(n), message: n.message.replace(/ \(Demo[^)]*\)/g, '') }))
  );
  await AuditLog.create(
    data.INITIAL_AUDIT_LOGS.map((a) => ({
      ...rename(a),
      reason: a.action === 'Listing Held' ? 'Held for manual review' : a.reason,
    }))
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    assertEnv();
    await connectDb(env.mongoUri);
    const reset = process.argv.includes('--reset');
    if (!reset && (await User.estimatedDocumentCount()) > 0) {
      console.log('The database already has users. Nothing changed. Use "npm run seed -- --reset" to wipe and reload it.');
    } else {
      // Only this application's collections are dropped, never the whole database.
      for (const model of Object.values(mongoose.models)) {
        await model.collection.drop().catch((err) => {
          if (err.codeName !== 'NamespaceNotFound') throw err;
        });
      }
      await Promise.all(Object.values(mongoose.models).map((model) => model.init().then(() => model.createIndexes())));
      await seedDatabase();
      console.log(`Demo data loaded. All demo accounts use the password ${DEMO_PASSWORD}`);
    }
  } catch (err) {
    console.error(`Seeding failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDb();
  }
}
