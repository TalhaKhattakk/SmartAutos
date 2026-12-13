import mongoose from 'mongoose';
import { createSchema } from './base.js';

const wishSchema = createSchema('wish', {
  userId: { type: String, required: true, index: true },
  listingId: { type: String, required: true, index: true },
  priceAtAdd: { type: Number, required: true },
  alertsEnabled: { type: Boolean, default: true },
  priceDropAlert: { type: Boolean, default: true },
  stockAlert: { type: Boolean, default: true },
  inApp: { type: Boolean, default: true },
  email: { type: Boolean, default: false },
});
wishSchema.index({ userId: 1, listingId: 1 }, { unique: true });
export const WishlistItem = mongoose.model('WishlistItem', wishSchema);

export const PartRequest = mongoose.model(
  'PartRequest',
  createSchema('REQ', {
    buyerId: { type: String, required: true, index: true },
    partName: { type: String, required: true },
    partNumber: { type: String, default: '' },
    category: { type: String, default: '' },
    vehicle: { make: String, model: String, year: Number, variant: String },
    preferredCondition: { type: String, default: 'Any' },
    budget: { type: Number, default: null },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Open', 'Closed', 'Expired'], default: 'Open', index: true },
    matchedSellerIds: [String],
    expiresAt: { type: Date, required: true },
  })
);

export const RequestOffer = mongoose.model(
  'RequestOffer',
  createSchema('off', {
    requestId: { type: String, required: true, index: true },
    sellerId: { type: String, required: true },
    sellerBusinessName: String,
    responseType: { type: String, enum: ['Available', 'Not available'], required: true },
    listingId: { type: String, default: null },
    offeredPrice: { type: Number, default: null },
    offeredCondition: { type: String, default: '' },
    note: { type: String, default: '' },
  })
);
