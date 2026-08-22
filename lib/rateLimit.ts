// Stream C (feat/judge) — in-memory per-IP rate limiter.
//
// No Redis/Upstash: this is a 2-hour booth demo on a single Vercel instance,
// not a service that needs to survive scale-out or redeploys. A Map reset on
// cold start is an acceptable trade for zero new infra. If the app ever runs
// on multiple instances behind the same URL, swap this for a shared store —
// the call site (app/api/chat/route.ts) doesn't need to change.

interface Bucket {
  count: number;
  windowStart: number;
}

const buckets = new Map<string, Bucket>();

// Sweep occasionally so the Map doesn't grow unbounded over a long-running
// instance. Cheap and approximate is fine here.
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (now - bucket.windowStart > SWEEP_INTERVAL_MS) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

// Fixed-window counter: `limit` requests per `windowMs`, per key.
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || now - bucket.windowStart >= windowMs) {
    buckets.set(key, { count: 1, windowStart: now });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (bucket.count < limit) {
    bucket.count += 1;
    return { allowed: true, retryAfterMs: 0 };
  }

  return { allowed: false, retryAfterMs: windowMs - (now - bucket.windowStart) };
}

// Best-effort client identifier behind Vercel's proxy. Never trust this for
// anything security-critical — it's only for shedding load from a crowd.
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
