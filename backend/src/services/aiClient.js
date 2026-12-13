/** Calls the Python AI services. Callers decide the fallback when a call throws. */
import { env } from '../config/env.js';
import { AiLog } from '../models/platform.js';

export async function callAi(path, body, signal = AbortSignal.timeout(5000)) {
  const raw = Buffer.isBuffer(body);
  const res = await fetch(`${env.aiServiceUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': raw ? 'application/octet-stream' : 'application/json' },
    body: raw ? body : JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(`AI service ${path} answered ${res.status}.`);
  return res.json();
}

/** A failed log entry must never fail the request it describes. */
export const logAi = (entry) => AiLog.create(entry).catch((err) => console.error(`AI log not saved: ${err.message}`));

export async function aiHealth() {
  const started = Date.now();
  try {
    const res = await fetch(`${env.aiServiceUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return { online: res.ok, ms: Date.now() - started };
  } catch {
    return { online: false, ms: null };
  }
}
