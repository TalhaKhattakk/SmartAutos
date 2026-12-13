import crypto from 'node:crypto';

export const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}${crypto.randomBytes(4).toString('hex')}`;
export const randomToken = () => crypto.randomBytes(32).toString('hex');
export const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
