import { AuditLog } from '../models/platform.js';

export const audit = (admin, action, entityType, entityRef, reason) =>
  AuditLog.create({ adminId: admin._id, adminName: admin.name, action, entityType, entityRef, reason });
