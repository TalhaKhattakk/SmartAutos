import mongoose from 'mongoose';
import { makeId } from '../utils/ids.js';

const { Schema } = mongoose;

/** String ids ("lst-…", "usr-…") so URLs stay readable; JSON output exposes `id` and hides internals. */
export function createSchema(prefix, definition, options = {}) {
  const schema = new Schema(
    { _id: { type: String, default: () => makeId(prefix) }, ...definition },
    { versionKey: false, timestamps: true, ...options }
  );
  schema.set('toJSON', {
    virtuals: false,
    transform: (_doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      return ret;
    },
  });
  return schema;
}

/** Same output shape for `.lean()` results. */
export function toClient(doc) {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(toClient);
  const { _id, ...rest } = doc.toObject ? doc.toObject() : doc;
  return { id: _id, ...rest };
}
