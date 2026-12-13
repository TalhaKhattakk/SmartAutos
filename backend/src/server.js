import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { assertEnv, env } from './config/env.js';
import { scheduleRequestExpiry } from './jobs/expireRequests.js';

try {
  assertEnv();
  await connectDb(env.mongoUri);
  scheduleRequestExpiry();
  createApp().listen(env.port, () => console.log(`SmartAutos API on http://localhost:${env.port}/api/v1`));
} catch (err) {
  console.error(`Could not start: ${err.message}`);
  process.exit(1);
}
