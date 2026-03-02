import { Queue } from 'bullmq'

let _ingestQueue: Queue | null = null

export function getIngestQueue(): Queue {
  if (!_ingestQueue) {
    const url = process.env['REDIS_URL']
    if (!url) throw new Error('REDIS_URL is not set')

    // Parse the Redis URL to get connection options for BullMQ
    const parsed = new URL(url)
    const connectionOpts = {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379', 10),
      username: parsed.username || undefined,
      password: parsed.password || undefined,
      tls: parsed.protocol === 'rediss:' ? {} : undefined,
    }

    _ingestQueue = new Queue('ingest', {
      connection: connectionOpts,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: 100,
        removeOnFail: 200,
      },
    })
  }
  return _ingestQueue
}
