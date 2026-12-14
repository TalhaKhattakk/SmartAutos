import mongoose from 'mongoose';
import { createSchema } from './base.js';

export const LISTING_STATUSES = ['Draft', 'Published', 'Held for review', 'Rejected', 'Paused', 'Removed'];
export const LIVE_STATUSES = ['Published'];

const schema = createSchema('lst', {
  sellerId: { type: String, required: true, index: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  brand: { type: String, required: true },
  partNumber: { type: String, default: '' },
  oemNumbers: [String],
  condition: { type: String, enum: ['New', 'Used', 'Refurbished'], required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  warrantyMonths: { type: Number, default: 0, min: 0 },
  description: { type: String, default: '' },
  specs: { type: Map, of: String, default: {} },
  // addedAt: when the photo was first submitted, which decides who had a copied photo first.
  // hash: perceptual hash for duplicate detection. Unset = not computed yet, '' = cannot be compared.
  images: [new mongoose.Schema({ id: String, url: String, hash: String, addedAt: Date }, { _id: false })],
  universal: { type: Boolean, default: false },
  declaredFitments: [
    new mongoose.Schema(
      { make: String, model: String, yearFrom: Number, yearTo: Number, variant: String },
      { _id: false }
    ),
  ],
  status: { type: String, enum: LISTING_STATUSES, default: 'Draft', index: true },
  featured: { type: Boolean, default: false },
  moderationFeedback: { type: mongoose.Schema.Types.Mixed, default: null },
  // Price and stock buyers last saw, kept only while the listing is off sale, for wishlist alerts.
  lastLive: { type: new mongoose.Schema({ price: Number, stock: Number }, { _id: false }), default: undefined },
}, { minimize: false });
schema.index({ status: 1, category: 1, price: 1 });
schema.set('toJSON', {
  flattenMaps: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.lastLive;
    return ret;
  },
});

export const Listing = mongoose.model('Listing', schema);
