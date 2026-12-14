import mongoose from 'mongoose';
import { createSchema } from './base.js';

export const ROLES = ['buyer', 'seller', 'administrator'];

const schema = createSchema('usr', {
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  passwordHash: { type: String, required: true },
  businessName: { type: String, default: '' },
  contactDetails: { type: String, default: '' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  province: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  roles: { type: [{ type: String, enum: ROLES }], default: ['buyer'] },
  activeRole: { type: String, enum: ROLES, default: 'buyer' },
  verified: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' },
  failedAttempts: { type: Number, default: 0 },
  lockedUntil: { type: Date, default: null },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  notificationPrefs: {
    inApp: { type: Boolean, default: true },
    email: { type: Boolean, default: true },
    priceDrops: { type: Boolean, default: true },
    stockAlerts: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
  },
  cart: [
    new mongoose.Schema(
      { listingId: String, quantity: { type: Number, min: 1 }, priceSnapshot: Number },
      { _id: false }
    ),
  ],
  tokenVersion: { type: Number, default: 0 },
  verifyTokenHash: String,
  verifyTokenExpires: Date,
  resetTokenHash: String,
  resetTokenExpires: Date,
});

const PRIVATE_FIELDS = ['passwordHash', 'tokenVersion', 'verifyTokenHash', 'verifyTokenExpires', 'resetTokenHash', 'resetTokenExpires', 'cart'];
schema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    PRIVATE_FIELDS.forEach((f) => delete ret[f]);
    return ret;
  },
});

export const User = mongoose.model('User', schema);

/** A suspended seller's parts stay in the database but are not shown to the public. */
export const suspendedSellerIds = () => User.distinct('_id', { status: 'Suspended' });
export const isSuspended = async (userId) => Boolean(await User.exists({ _id: userId, status: 'Suspended' }));
