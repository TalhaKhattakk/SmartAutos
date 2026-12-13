import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transport = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

/** Fire-and-forget with retries: a mail failure never blocks the action that triggered it. */
export function sendEmail(to, subject, text, attempt = 1) {
  if (!transport) {
    if (process.env.NODE_ENV !== 'test') console.log(`[email not sent, no SMTP] to=${to} subject="${subject}"`);
    return;
  }
  transport.sendMail({ from: env.smtp.from, to, subject, text }).catch((err) => {
    console.error(`Email attempt ${attempt} failed: ${err.message}`);
    if (attempt < 3) setTimeout(() => sendEmail(to, subject, text, attempt + 1), attempt * 30000).unref();
  });
}
