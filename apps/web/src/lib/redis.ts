// Simple Redis operations using ioredis for rate limiting
// Avoids version conflicts with BullMQ's internal ioredis by using the URL directly

let _redis: import('ioredis').Redis | null = null

export async function getRedis() {
  if (!_redis) {
    const { Redis } = await import('ioredis')
    const url = process.env['REDIS_URL']
    if (!url) throw new Error('REDIS_URL is not set')
    _redis = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      enableReadyCheck: false,
    })
  }
  return _redis
}

export async function redisIncr(key: string): Promise<number> {
  const redis = await getRedis()
  return redis.incr(key)
}

export async function redisExpire(key: string, seconds: number): Promise<void> {
  const redis = await getRedis()
  await redis.expire(key, seconds)
}
