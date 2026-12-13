import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { endSession, requireAuth, startSession } from '../middleware/auth.js';
import { limiter, parse, wrap } from '../middleware/http.js';
import { sendEmail } from '../services/email.js';
import { ApiError, badRequest } from '../utils/errors.js';
import { hashToken, randomToken } from '../utils/ids.js';

const router = Router();
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const BCRYPT_ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;

export const email = z.string().trim().toLowerCase().email().max(120);
export const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72)
  .regex(/[a-z]/, 'Password needs a lowercase letter.')
  .regex(/[A-Z]/, 'Password needs an uppercase letter.')
  .regex(/\d/, 'Password needs a number.');

const emailLink = (path, address, token) =>
  `${env.clientOrigin}${path}?email=${encodeURIComponent(address)}&token=${token}`;

async function issueVerification(user) {
  const token = randomToken();
  user.verifyTokenHash = hashToken(token);
  user.verifyTokenExpires = new Date(Date.now() + 24 * 3600 * 1000);
  await user.save();
  sendEmail(user.email, 'Verify your SmartAutos account', `Open this link within 24 hours:\n${emailLink('/verify-email', user.email, token)}`);
  return token;
}

router.post(
  '/register',
  limiter(10, 15),
  wrap(async (req, res) => {
    const data = parse(
      z.object({
        name: z.string().trim().min(2).max(80),
        email,
        phone: z.string().trim().max(20).default(''),
        password,
        roles: z.array(z.enum(['buyer', 'seller'])).min(1).default(['buyer']),
        businessName: z.string().trim().max(100).default(''),
        contactDetails: z.string().trim().max(200).default(''),
      }),
      req.body
    );
    // The reply is the same whether or not the address is already registered.
    const reply = { ok: true, message: 'If this email is eligible, a verification link has been sent.' };
    if (await User.exists({ email: data.email })) return res.status(202).json(reply);

    const { password: plain, ...fields } = data;
    const user = new User({
      ...fields,
      passwordHash: await bcrypt.hash(plain, BCRYPT_ROUNDS),
      activeRole: data.roles.includes('buyer') ? 'buyer' : data.roles[0],
    });
    const token = await issueVerification(user);
    res.status(202).json(env.exposeEmailLinks ? { ...reply, devToken: token } : reply);
  })
);

router.post(
  '/verify-email',
  limiter(20, 15),
  wrap(async (req, res) => {
    const data = parse(z.object({ email, token: z.string().min(1).max(200) }), req.body);
    const user = await User.findOne({ email: data.email, verifyTokenHash: hashToken(data.token) });
    if (!user) throw badRequest('Verification link is invalid or already used.', 'INVALID_TOKEN');
    if (user.verifyTokenExpires < new Date()) {
      throw badRequest('This verification link has expired. Please request a new one.', 'EXPIRED_TOKEN');
    }
    user.verified = true;
    user.verifyTokenHash = undefined;
    user.verifyTokenExpires = undefined;
    await user.save();
    res.json({ ok: true, message: 'Email verified. You can now sign in.' });
  })
);

router.post(
  '/resend-verification',
  limiter(5, 15),
  wrap(async (req, res) => {
    const data = parse(z.object({ email }), req.body);
    const user = await User.findOne({ email: data.email, verified: false });
    const token = user ? await issueVerification(user) : null;
    res.json({ ok: true, ...(env.exposeEmailLinks && token ? { devToken: token } : {}) });
  })
);

router.post(
  '/login',
  limiter(20, 15),
  wrap(async (req, res) => {
    const data = parse(z.object({ email, password: z.string().min(1).max(200) }), req.body);
    const invalid = new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    const locked = new ApiError(423, 'LOCKED', `Account temporarily locked after ${MAX_FAILED} failed attempts. Try again in ${LOCK_MINUTES} minutes.`);

    const user = await User.findOne({ email: data.email });
    if (!user) throw invalid;
    if (user.lockedUntil && user.lockedUntil > new Date()) throw locked;

    if (!(await bcrypt.compare(data.password, user.passwordHash))) {
      // $inc so parallel guesses cannot undercount.
      const updated = await User.findByIdAndUpdate(user._id, { $inc: { failedAttempts: 1 } }, { returnDocument: 'after' });
      if (updated.failedAttempts >= MAX_FAILED) {
        await User.updateOne({ _id: user._id }, { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60000) });
        throw locked;
      }
      throw invalid;
    }
    if (user.status === 'Suspended') throw new ApiError(403, 'SUSPENDED', 'Your account has been suspended by an administrator.');
    if (!user.verified) throw new ApiError(403, 'UNVERIFIED', 'Please verify your email address before signing in.');

    user.failedAttempts = 0;
    user.lockedUntil = null;
    await user.save();
    startSession(res, user);
    res.json({ ok: true, user });
  })
);

router.post('/logout', (_req, res) => {
  endSession(res);
  res.json({ ok: true });
});

router.post(
  '/forgot-password',
  limiter(5, 15),
  wrap(async (req, res) => {
    const data = parse(z.object({ email }), req.body);
    const user = await User.findOne({ email: data.email });
    let token = null;
    if (user) {
      token = randomToken();
      user.resetTokenHash = hashToken(token);
      user.resetTokenExpires = new Date(Date.now() + 3600 * 1000);
      await user.save();
      sendEmail(user.email, 'Reset your SmartAutos password', `This link works once, within 1 hour:\n${emailLink('/reset-password', user.email, token)}`);
    }
    res.json({ ok: true, ...(env.exposeEmailLinks && token ? { devToken: token } : {}) });
  })
);

router.post(
  '/reset-password',
  limiter(10, 15),
  wrap(async (req, res) => {
    const data = parse(z.object({ email, token: z.string().min(1).max(200), password }), req.body);
    const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
    const user = await User.findOneAndUpdate(
      { email: data.email, resetTokenHash: hashToken(data.token), resetTokenExpires: { $gt: new Date() } },
      {
        $set: { passwordHash, failedAttempts: 0, lockedUntil: null },
        $unset: { resetTokenHash: 1, resetTokenExpires: 1 },
        $inc: { tokenVersion: 1 },
      }
    );
    if (!user) throw badRequest('This password reset link is expired or has already been used.', 'EXPIRED_TOKEN');
    res.json({ ok: true, message: 'Password updated. You may now sign in.' });
  })
);

router.post(
  '/change-password',
  limiter(10, 15),
  wrap(requireAuth, async (req, res) => {
    const data = parse(z.object({ currentPassword: z.string().max(200), newPassword: password }), req.body);
    if (!(await bcrypt.compare(data.currentPassword, req.user.passwordHash))) {
      throw badRequest('Current password is incorrect.', 'WRONG_PASSWORD');
    }
    req.user.passwordHash = await bcrypt.hash(data.newPassword, BCRYPT_ROUNDS);
    req.user.tokenVersion += 1;
    await req.user.save();
    startSession(res, req.user);
    res.json({ ok: true });
  })
);

export default router;
