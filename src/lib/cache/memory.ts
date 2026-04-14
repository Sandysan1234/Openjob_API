// ✅ Konsep cache dulu, Redis nanti
type CacheEntry<T> = {
  value: T;
  expiry: number; // timestamp dalam ms
};

class MemoryCache {
  private store = new Map<string, CacheEntry<any>>();
  private ttlMs: number;

  constructor(ttlSeconds: number = 300) {
    this.ttlMs = ttlSeconds * 1000;
  }

  set<T>(key: string, value: T): void {
    this.store.set(key, {
      value,
      expiry: Date.now() + this.ttlMs,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    
    if (Date.now() > entry.expiry) {
      this.store.delete(key); // expired
      return null;
    }
    return entry.value as T;
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  // Nanti saat pakai Redis, kita buat interface CacheProvider
  // dan implementasi MemoryCache / RedisCache yang interchangeable
}

export const cache = new MemoryCache(
  parseInt(process.env.CACHE_TTL_SECONDS || "300")
);