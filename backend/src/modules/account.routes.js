import { Router } from 'express';
import { z } from 'zod';
import { Vehicle, VehicleRequest } from '../models/catalogue.js';
import { Notification } from '../models/platform.js';
import { requireAuth } from '../middleware/auth.js';
import { parse, wrap } from '../middleware/http.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';

/** Profile, seller activation, role switching, My Garage and the notification centre. */
const router = Router();
const text = (max = 200) => z.string().trim().max(max);
const prefs = z
  .object({ inApp: z.boolean(), email: z.boolean(), priceDrops: z.boolean(), stockAlerts: z.boolean(), orderUpdates: z.boolean() })
  .partial();

router.patch(
  '/users/me',
  wrap(requireAuth, async (req, res) => {
    // Email, roles and status are deliberately not editable here; unknown keys are dropped.
    const data = parse(
      z
        .object({
          name: text(80).min(2),
          phone: text(20),
          businessName: text(100),
          contactDetails: text(),
          address: text(),
          city: text(60),
          province: text(60),
          postalCode: text(12),
          notificationPrefs: prefs,
        })
        .partial(),
      req.body
    );
    const { notificationPrefs, ...fields } = data;
    Object.assign(req.user, fields);
    if (notificationPrefs) Object.entries(notificationPrefs).forEach(([k, v]) => req.user.set(`notificationPrefs.${k}`, v));
    await req.user.save();
    res.json({ ok: true, user: req.user });
  })
);

router.post(
  '/users/me/seller',
  wrap(requireAuth, async (req, res) => {
    const data = parse(z.object({ phone: text(20).min(7), businessName: text(100).default(''), contactDetails: text().min(3) }), req.body);
    Object.assign(req.user, data);
    if (!req.user.roles.includes('seller')) req.user.roles.push('seller');
    req.user.activeRole = 'seller';
    await req.user.save();
    res.json({ ok: true, user: req.user });
  })
);

router.patch(
  '/users/me/role',
  wrap(requireAuth, async (req, res) => {
    const { role } = parse(z.object({ role: z.enum(['buyer', 'seller', 'administrator']) }), req.body);
    if (!req.user.roles.includes(role)) throw forbidden('Your account does not have that role.');
    req.user.activeRole = role;
    await req.user.save();
    res.json({ ok: true });
  })
);

const vehicleSchema = z.object({
  make: text(40).min(1),
  model: text(40).min(1),
  year: z.coerce.number().int().min(1950).max(2100),
  variant: text(60).default(''),
  isDefault: z.boolean().optional(),
  nickname: text(40).default(''),
});

const clearDefault = (userId) => Vehicle.updateMany({ userId }, { isDefault: false });

router.post(
  '/garage/vehicles',
  wrap(requireAuth, async (req, res) => {
    const data = parse(vehicleSchema, req.body);
    const isDefault = data.isDefault || !(await Vehicle.exists({ userId: req.user._id }));
    if (isDefault) await clearDefault(req.user._id);
    const vehicle = await Vehicle.create({ ...data, isDefault, userId: req.user._id });
    res.status(201).json({ ok: true, vehicle });
  })
);

router.patch(
  '/garage/vehicles/:id',
  wrap(requireAuth, async (req, res) => {
    const parsed = parse(vehicleSchema.partial(), req.body);
    const data = Object.fromEntries(Object.entries(parsed).filter(([key]) => key in req.body));
    const vehicle = await Vehicle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!vehicle) throw notFound('Vehicle not found.');
    if (data.isDefault) await clearDefault(req.user._id);
    Object.assign(vehicle, data);
    await vehicle.save();
    res.json({ ok: true, vehicle });
  })
);

router.delete(
  '/garage/vehicles/:id',
  wrap(requireAuth, async (req, res) => {
    const removed = await Vehicle.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!removed) throw notFound('Vehicle not found.');
    res.json({ ok: true });
  })
);

router.post(
  '/garage/vehicle-requests',
  wrap(requireAuth, async (req, res) => {
    const data = parse(vehicleSchema.omit({ isDefault: true }).extend({ notes: text(500).default('') }), req.body);
    if ((await VehicleRequest.countDocuments({ userId: req.user._id, status: 'Pending' })) >= 5) {
      throw badRequest('You already have 5 vehicle requests waiting for review.');
    }
    const request = await VehicleRequest.create({ ...data, userId: req.user._id, userName: req.user.name });
    res.status(201).json({ ok: true, request });
  })
);

router.post(
  '/notifications/read-all',
  wrap(requireAuth, async (req, res) => {
    await Notification.updateMany({ userId: req.user._id }, { isRead: true });
    res.json({ ok: true });
  })
);

router.post(
  '/notifications/:id/read',
  wrap(requireAuth, async (req, res) => {
    await Notification.updateOne({ _id: req.params.id, userId: req.user._id }, { isRead: true });
    res.json({ ok: true });
  })
);

export default router;
