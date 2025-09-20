// Simple in-memory cache middleware with per-user scoping and TTL
// NOTE: For production, prefer Redis. This is a lightweight improvement to reduce API latency.

const DEFAULT_TTL_MS = 30 * 1000; // 30 seconds

// Cache store: Map<cacheKey, { expiresAt: number, payload: any }>
const cacheStore = new Map();

function buildCacheKey(req, keyPrefix = "") {
  // Scope by path + query + user/admin id when available to avoid leaking data across tenants
  const base = `${req.method}:${req.originalUrl}`;
  // Try to scope by admin/driver id if present on req
  const scopeId = req.admin?.id || req.driver?.id || "public";
  return `${keyPrefix}:${scopeId}:${base}`;
}

function cacheResponse(ttlMs = DEFAULT_TTL_MS, keyPrefix = "") {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== "GET") return next();

    const key = buildCacheKey(req, keyPrefix);
    const now = Date.now();

    // Serve from cache if valid
    const cached = cacheStore.get(key);
    if (cached && cached.expiresAt > now) {
      res.setHeader("X-Cache-Hit", "1");
      return res.status(200).json(cached.payload);
    }

    // Wrap res.json to store the payload
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      try {
        cacheStore.set(key, { payload: body, expiresAt: now + ttlMs });
        res.setHeader("X-Cache-Hit", "0");
      } catch (_) {
        // fail silently
      }
      return originalJson(body);
    };

    next();
  };
}

// Simple helpers to invalidate caches on write operations when you know the prefixes
function invalidateByPrefix(prefix) {
  const keys = Array.from(cacheStore.keys());
  for (const k of keys) {
    if (k.startsWith(prefix)) cacheStore.delete(k);
  }
}

module.exports = { cacheResponse, invalidateByPrefix };
