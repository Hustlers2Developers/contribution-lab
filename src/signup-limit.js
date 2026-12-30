// DevCircle runs in a single Node process. Use the same lifetime as the in-memory store.
export function signupLimit() {
  const clients = new Map();
  const windowMs = 60_000;
  return (address, now = Date.now()) => {
    // Entries are ordered by the start of their fixed window. Never flush everyone on overflow.
    for (const [key, bucket] of clients) {
      if (bucket.until > now) break;
      clients.delete(key);
    }
    let bucket = clients.get(address);
    if (!bucket) {
      if (clients.size >= 4096) return 60;
      bucket = { until: now + windowMs, requests: 0 };
      clients.set(address, bucket);
    }
    bucket.requests++;
    return bucket.requests <= 12 ? 0 : Math.ceil((bucket.until - now) / 1000);
  };
}
