// Caches upstream responses so repeat visits don't spend provider quota.
// Cloudflare exposes caches.default; in `npm run dev` we fall back to an in-memory map.

const memory = new Map<string, { expires: number; value: unknown }>();

const cfCache = (): Cache | null => {
  const c = (globalThis as { caches?: CacheStorage & { default?: Cache } }).caches;
  return c?.default ?? null;
};

export const cached = async <T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> => {
  const url = `https://cache.onion.internal/${encodeURIComponent(key)}`;
  const cache = cfCache();

  if (cache) {
    const hit = await cache.match(url);
    if (hit) return (await hit.json()) as T;
  } else {
    const hit = memory.get(key);
    if (hit && hit.expires > Date.now()) return hit.value as T;
  }

  const value = await load();
  if (cache) {
    await cache.put(
      url,
      new Response(JSON.stringify(value), {
        headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${ttlSeconds}` },
      })
    );
  } else {
    memory.set(key, { expires: Date.now() + ttlSeconds * 1000, value });
  }
  return value;
};
