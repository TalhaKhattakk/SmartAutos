import { PartRequest } from '../models/assistance.js';
import { Listing } from '../models/Listing.js';
import { notify } from './notify.js';

export function fitsVehicle(listing, vehicle) {
  if (listing.universal || !vehicle?.make) return true;
  return (listing.declaredFitments || []).some(
    (f) =>
      f.make === vehicle.make &&
      f.model === vehicle.model &&
      (!vehicle.year || (vehicle.year >= f.yearFrom && vehicle.year <= f.yearTo))
  );
}

const keywords = (text = '') => text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);

/** A listing matches by part number, or by category/keyword for a vehicle it fits. */
export function listingMatchesRequest(listing, request) {
  if (request.partNumber && listing.partNumber && request.partNumber.toLowerCase() === listing.partNumber.toLowerCase()) return true;
  if (!fitsVehicle(listing, request.vehicle)) return false;
  if (request.category && request.category === listing.category) return true;
  const title = listing.title.toLowerCase();
  return keywords(request.partName).some((word) => title.includes(word));
}

export async function findMatchingSellers(request) {
  const listings = await Listing.find({ status: 'Published', sellerId: { $ne: request.buyerId } }).lean();
  return [...new Set(listings.filter((l) => listingMatchesRequest(l, request)).map((l) => l.sellerId))];
}

/** When a listing goes live, tell buyers whose open requests it matches. */
export async function matchNewListing(listing) {
  if (listing.status !== 'Published') return;
  const requests = await PartRequest.find({ status: 'Open', buyerId: { $ne: listing.sellerId } }).lean();
  for (const request of requests) {
    const withinBudget = !request.budget || listing.price <= request.budget * 1.2;
    if (withinBudget && listingMatchesRequest(listing, request)) {
      await notify(request.buyerId, {
        type: 'request',
        title: 'New listing matches your part request',
        message: `"${listing.title}" (PKR ${listing.price.toLocaleString()}) may match your request ${request._id}.`,
        link: `/products/${listing._id}`,
      });
    }
  }
}
