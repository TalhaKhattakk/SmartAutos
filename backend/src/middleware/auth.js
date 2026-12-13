import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { forbidden, unauthorized } from '../utils/errors.js';

export const SESSION_COOKIE = 'sa_session';
const SESSION_HOURS = 8;

const cookieOptions = () => ({ httpOnly: true, sameSite: 'strict', secure: env.isProduction, path: '/' });

export function startSession(res, user) {
  const token = jwt.sign({ sub: user._id, v: user.tokenVersion }, env.jwtSecret, { expiresIn: `${SESSION_HOURS}h` });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_HOURS * 3600 * 1000 });
}

export const endSession = (res) => res.clearCookie(SESSION_COOKIE, cookieOptions());

async function readUser(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.v || user.status === 'Suspended') return null;
    return user;
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') return null;
    throw err;
  }
}

export async function optionalAuth(req, _res, next) {
  req.user = await readUser(req);
  next();
}

export async function requireAuth(req, res, next) {
  req.user = await readUser(req);
  if (!req.user) {
    if (req.cookies?.[SESSION_COOKIE]) endSession(res);
    throw unauthorized('Your session has expired. Please sign in again.', 'SESSION_EXPIRED');
  }
  if (!req.user.verified) throw forbidden('Please verify your email address first.', 'UNVERIFIED');
  next();
}

export const requireRole = (role) => (req, _res, next) => {
  if (!req.user?.roles.includes(role)) throw forbidden();
  next();
};
