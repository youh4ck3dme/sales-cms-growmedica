/** Simple in-memory sliding window rate limiter (per process). */

type Bucket = { timestamps: number[] }

const buckets = new Map<string, Bucket>()

export function rateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now()
  const bucket = buckets.get(key) || { timestamps: [] }
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs)

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0]
    const retryAfterSec = Math.ceil((windowMs - (now - oldest)) / 1000)
    buckets.set(key, bucket)
    return { ok: false, retryAfterSec }
  }

  bucket.timestamps.push(now)
  buckets.set(key, bucket)
  return { ok: true }
}
