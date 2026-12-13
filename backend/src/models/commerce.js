import mongoose from 'mongoose';
import { createSchema } from './base.js';

const { Schema } = mongoose;

export const ORDER_STATUSES = ['Placed', 'Confirmed', 'Dispatched', 'Delivered', 'Completed', 'Cancelled'];

export const Order = mongoose.model(
  'Order',
  createSchema('ORD', {
    buyerId: { type: String, required: true, index: true },
    sellerId: { type: String, required: true, index: true },
    // Price, title and image are snapshots so later listing edits never change a placed order.
    items: [
      new Schema(
        {
          id: String,
          listingId: String,
          title: String,
          brand: String,
          condition: String,
          quantity: Number,
          unitPrice: Number,
          image: String,
        },
        { _id: false }
      ),
    ],
    total: Number,
    paymentMethod: { type: String, enum: ['Cash on Delivery', 'Online Payment (Sandbox)'], required: true },
    paymentStatus: String,
    paymentId: String,
    deliveryAddress: {
      recipientName: String,
      phone: String,
      address: String,
      city: String,
      province: String,
      postalCode: String,
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'Placed' },
    timeline: [new Schema({ status: String, timestamp: Date, note: String }, { _id: false })],
  })
);

/** Sandbox payment session. Card details are never collected or stored. */
export const Payment = mongoose.model(
  'Payment',
  createSchema('pay', {
    buyerId: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Used'], default: 'Pending' },
  })
);

const reviewSchema = createSchema('rev', {
  orderId: { type: String, required: true },
  orderItemId: { type: String, required: true },
  listingId: { type: String, required: true, index: true },
  sellerId: { type: String, required: true, index: true },
  buyerId: { type: String, required: true },
  buyerName: String,
  productRating: { type: Number, min: 1, max: 5 },
  sellerRating: { type: Number, min: 1, max: 5 },
  comment: { type: String, default: '' },
});
reviewSchema.index({ orderId: 1, orderItemId: 1 }, { unique: true });
export const Review = mongoose.model('Review', reviewSchema);
