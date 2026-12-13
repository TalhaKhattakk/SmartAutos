import mongoose from 'mongoose';
import { createSchema } from './base.js';

export const Notification = mongoose.model(
  'Notification',
  createSchema('notif', {
    userId: { type: String, required: true, index: true },
    type: { type: String, default: 'account' },
    title: String,
    message: String,
    link: { type: String, default: '/notifications' },
    isRead: { type: Boolean, default: false },
  })
);

/** Listings waiting for a human decision, added by the fraud check or by resubmission. */
export const ReviewFlag = mongoose.model(
  'ReviewFlag',
  createSchema('ff', {
    listingId: { type: String, required: true, index: true },
    riskLevel: { type: String, default: 'Unscored' },
    fraudScore: { type: Number, default: null },
    reasons: [String],
    reviewStatus: { type: String, default: 'Pending' },
  })
);

const auditSchema = createSchema('aud', {
  adminId: { type: String, required: true },
  adminName: String,
  action: String,
  entityType: String,
  entityRef: String,
  reason: String,
  timestamp: { type: Date, default: Date.now },
});

// The audit log can only be appended to.
const refuse = function refuse() {
  throw new Error('The audit log is append-only.');
};
auditSchema.pre(
  ['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete'],
  refuse
);
auditSchema.pre('save', function onSave() {
  if (!this.isNew) refuse();
});
export const AuditLog = mongoose.model('AuditLog', auditSchema);

/** Requests to the AI services and their results, kept for review. */
export const AiLog = mongoose.model(
  'AiLog',
  createSchema('ail', {
    service: { type: String, required: true, index: true },
    subjectId: String,
    input: mongoose.Schema.Types.Mixed,
    result: mongoose.Schema.Types.Mixed,
    ms: Number,
  })
);
