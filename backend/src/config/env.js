import 'dotenv/config';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  isProduction,
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  // 'auto' follows the fraud risk level; 'hold' makes every new or changed listing wait for an administrator.
  newListingPolicy: process.env.NEW_LISTING_POLICY === 'hold' ? 'hold' : 'auto',
  aiServiceUrl: (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, ''),
  uploadDir: path.join(rootDir, 'uploads'),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'SmartAutos <no-reply@smartautos.demo>',
  },
};

// On some Windows networks Node cannot look up "mongodb+srv" addresses; this overrides DNS for this app only.
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));

// Without SMTP there is no way to receive verification links, so development returns them to the browser.
env.exposeEmailLinks = !isProduction && !env.smtp.host;

export function assertEnv() {
  if (!env.mongoUri) throw new Error('MONGODB_URI is empty. Set it in backend/.env.');
  if (env.mongoUri.includes('<db_password>')) {
    throw new Error('MONGODB_URI still contains <db_password>. Put your real password in backend/.env.');
  }
  if (env.jwtSecret.length < 32 || env.jwtSecret.startsWith('change-me')) {
    throw new Error('JWT_SECRET must be a random string of at least 32 characters.');
  }
}
