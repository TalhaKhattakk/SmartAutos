import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/http.js';
import accountRoutes from './modules/account.routes.js';
import adminRoutes from './modules/admin.routes.js';
import assistanceRoutes from './modules/assistance.routes.js';
import authRoutes from './modules/auth.routes.js';
import bootstrapRoutes from './modules/bootstrap.routes.js';
import compatibilityRoutes from './modules/compatibility.routes.js';
import commerceRoutes from './modules/commerce.routes.js';
import listingRoutes from './modules/listings.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  app.use('/uploads', express.static(env.uploadDir, { dotfiles: 'deny', index: false }));

  app.get('/api/v1/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/listings', listingRoutes);
  app.use('/api/v1/compatibility', compatibilityRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1', bootstrapRoutes, accountRoutes, commerceRoutes, assistanceRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
