import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

const REDIS_URL = process.env.REDIS_URL;

export const redis =
  REDIS_URL && REDIS_URL.trim() !== ""
    ? (globalForRedis.redis ??
      new Redis(REDIS_URL, {
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      }))
    : undefined;

if (process.env.NODE_ENV !== "production" && redis) {
  globalForRedis.redis = redis;
  redis.on("error", (err) => {
    console.warn("Redis error (caching disabled):", err.message);
  });
}

export const isRedisAvailable = () => redis !== undefined;
