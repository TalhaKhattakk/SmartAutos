import mongoose from 'mongoose';
import { createSchema } from './base.js';

export const Category = mongoose.model(
  'Category',
  createSchema('cat', {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    artworkKey: { type: String, default: 'engine' },
    description: { type: String, default: '' },
  })
);

export const Brand = mongoose.model(
  'Brand',
  createSchema('brand', {
    name: { type: String, required: true, unique: true, trim: true },
    country: { type: String, default: '' },
  })
);

export const VehicleModel = mongoose.model(
  'VehicleModel',
  createSchema('vc', {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    years: [Number],
    variants: [String],
  })
);

const fitmentSchema = createSchema('fit', {
  partCategory: { type: String, required: true },
  partNumber: { type: String, default: '' },
  oemNumber: { type: String, default: '' },
  brand: { type: String, default: '' },
  make: { type: String, required: true },
  model: { type: String, required: true },
  yearFrom: { type: Number, required: true },
  yearTo: { type: Number, required: true },
  variant: { type: String, default: 'All' },
  notes: { type: String, default: '' },
});
fitmentSchema.index({ make: 1, model: 1, yearFrom: 1, yearTo: 1 });
export const Fitment = mongoose.model('Fitment', fitmentSchema);

export const Vehicle = mongoose.model(
  'Vehicle',
  createSchema('veh', {
    userId: { type: String, required: true, index: true },
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    variant: { type: String, default: '' },
    isDefault: { type: Boolean, default: false },
    nickname: { type: String, default: '' },
  })
);

export const VehicleRequest = mongoose.model(
  'VehicleRequest',
  createSchema('vreq', {
    userId: { type: String, required: true },
    userName: String,
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    variant: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Declined'], default: 'Pending' },
  })
);
