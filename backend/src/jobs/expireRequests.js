import { PartRequest } from '../models/assistance.js';

export const expireRequests = () =>
  PartRequest.updateMany({ status: 'Open', expiresAt: { $lt: new Date() } }, { status: 'Expired' });

export function scheduleRequestExpiry() {
  const run = () => expireRequests().catch((err) => console.error('Request expiry failed:', err.message));
  run();
  setInterval(run, 60 * 60 * 1000).unref();
}
