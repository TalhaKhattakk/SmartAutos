/** Gathers what the fraud service needs to score one listing (FR-M7-01). */
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { Listing } from '../models/Listing.js';
import { Brand } from '../models/catalogue.js';
import { callAi, logAi } from './aiClient.js';

const TIMEOUT_MS = 30000;

/** Hash of an uploaded photo; '' when it cannot be compared. Demo illustrations are not uploads. */
async function hashImage(url, signal) {
  if (!url.startsWith('/uploads/listings/')) return '';
  const file = await fs.readFile(path.join(env.uploadDir, 'listings', path.basename(url))).catch(() => null);
  if (!file) return '';
  return (await callAi('/images/hash', file, signal)).hash || '';
}

/** Photos of other sellers' submitted listings, hashing any that were uploaded before this check existed. */
async function otherSellerImages(sellerId, signal) {
  const listings = await Listing.find({ sellerId: { $ne: sellerId }, status: { $ne: 'Draft' } }, 'sellerId images createdAt').lean();
  const found = [];
  for (const listing of listings) {
    for (const image of listing.images || []) {
      let { hash } = image;
      if (hash === undefined || hash === null) {
        hash = await hashImage(image.url, signal);
        await Listing.updateOne({ _id: listing._id, 'images.url': image.url }, { $set: { 'images.$.hash': hash } });
      }
      const addedAt = (image.addedAt || listing.createdAt).getTime();
      if (hash) found.push({ hash, addedAt, listingId: listing._id, sellerId: listing.sellerId });
    }
  }
  return found;
}

/** Same part number if at least two others sell it, otherwise same category, brand and condition. */
async function comparablePrices(listing) {
  const others = { sellerId: { $ne: listing.sellerId }, status: 'Published' };
  const prices = async (filter) => (await Listing.find({ ...others, ...filter }, 'price').lean()).map((l) => l.price);
  if (listing.partNumber) {
    const same = await prices({ partNumber: listing.partNumber });
    if (same.length >= 2) return same;
  }
  const similar = await prices({ category: listing.category, brand: listing.brand, condition: listing.condition });
  return similar.length >= 3 ? similar : [];
}

/** Sets image hashes on the listing and returns { riskLevel, reasons }, or null if the check could not run. */
export async function screenListing(listing) {
  const started = Date.now();
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  // Stamped before anything can fail. A photo hashed before this field existed dates from its listing.
  for (const image of listing.images) {
    image.addedAt ||= image.hash === undefined || image.hash === null ? new Date() : listing.createdAt;
  }
  try {
    for (const image of listing.images) {
      if (image.hash === undefined || image.hash === null) image.hash = await hashImage(image.url, signal);
    }
    const [otherImages, prices, brands] = await Promise.all([
      otherSellerImages(listing.sellerId, signal),
      comparablePrices(listing),
      Brand.distinct('name'),
    ]);
    const { title, description, category, brand, price } = listing;
    const result = await callAi(
      '/fraud/score',
      {
        listing: { title, description, category, brand, price },
        sellerId: listing.sellerId,
        imageHashes: listing.images.filter((i) => i.hash).map((i) => i.hash),
        imageTimes: listing.images.filter((i) => i.hash).map((i) => i.addedAt.getTime()),
        otherImages,
        comparablePrices: prices,
        brands,
      },
      signal
    );
    await logAi({ service: 'fraud', subjectId: listing._id, input: { title, category, brand, price }, result, ms: Date.now() - started });
    return result;
  } catch (err) {
    console.error(`Fraud check failed for ${listing._id}: ${err.message}`);
    await logAi({ service: 'fraud', subjectId: listing._id, result: { error: err.message }, ms: Date.now() - started });
    return null;
  }
}
