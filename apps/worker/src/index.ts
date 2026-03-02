import { Worker, type Job } from 'bullmq'
import { Redis } from 'ioredis'
import { createHash } from 'crypto'
import { getDb, errors, errorEvents, projects, eq, and } from '@errorkit/db'
import { checkAlerts } from './alerts.js'

const REDIS_URL = process.env['REDIS_URL']
if (!REDIS_URL) {
  throw new Error('REDIS_URL is not set')
}

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null, // Required by BullMQ
})

interface IngestPayload {
  message: string
  level: string
  stack_trace: Array<{
    file?: string
    line?: number
    col?: number
    function?: string
    context_line?: string
  }>
  breadcrumbs: Array<{
    type?: string
    category?: string
    message?: string
    timestamp?: string
  }>
  user?: { id?: string; email?: string }
  request?: { url?: string; method?: string; headers_subset?: Record<string, string> }
  tags: Record<string, string>
  extra: Record<string, unknown>
  environment: string
  release?: string
  sdk_version?: string
}

interface JobData {
  projectId: string
  dsnKey: string
  payload: IngestPayload
  receivedAt: string
}

function normalizeFrame(frame: IngestPayload['stack_trace'][0]): string {
  const file = (frame.file ?? '').replace(/[0-9a-f]{8,}/g, 'HASH')
  const fn = (frame.function ?? '').replace(/[0-9a-f]{8,}/g, 'HASH')
  return `${file}:${frame.line ?? 0}:${fn}`
}

function hashString(input: string): string {
  return createHash('sha256').update(input).digest('hex').slice(0, 64)
}

async function processIngestJob(job: Job<JobData>): Promise<void> {
  const { projectId, payload } = job.data
  const db = getDb()

  // 1. Extract top frame and compute grouping key
  const topFrame = payload.stack_trace[0]
  const normalizedFrame = topFrame ? normalizeFrame(topFrame) : payload.message
  const groupingKey = hashString(`${projectId}:${normalizedFrame}`)

  // 2. Find or create error group
  let errorId: string
  let isNew = false

  const [existingError] = await db
    .select()
    .from(errors)
    .where(and(eq(errors.projectId, projectId), eq(errors.groupingKey, groupingKey)))
    .limit(1)

  if (existingError) {
    // Update existing error
    const newStatus = existingError.status === 'resolved' ? 'regressed' : existingError.status

    await db
      .update(errors)
      .set({
        eventCount: existingError.eventCount + 1,
        lastSeen: new Date(),
        status: newStatus,
      })
      .where(eq(errors.id, existingError.id))

    errorId = existingError.id
  } else {
    // Create new error
    isNew = true
    const culprit = topFrame
      ? `${topFrame.file ?? 'unknown'}:${topFrame.line ?? 0} in ${topFrame.function ?? 'unknown'}`
      : 'unknown'

    const [newError] = await db
      .insert(errors)
      .values({
        projectId,
        groupingKey,
        title: payload.message,
        culprit,
        firstSeen: new Date(),
        lastSeen: new Date(),
        environment: payload.environment ?? 'unknown',
        status: 'unresolved',
        eventCount: 1,
      })
      .returning()

    if (!newError) throw new Error('Failed to create error')
    errorId = newError.id
  }

  // 3. Insert error event
  const userIdHash = payload.user?.id
    ? hashString(payload.user.id)
    : null

  const ipHash = null // IP hash would come from headers, not in payload

  await db.insert(errorEvents).values({
    errorId,
    projectId,
    timestamp: new Date(job.data.receivedAt),
    payload: {
      stack_trace: payload.stack_trace,
      breadcrumbs: payload.breadcrumbs,
      user_context: payload.user,
      request_context: payload.request,
      tags: payload.tags,
      extra: payload.extra,
    },
    sdkVersion: payload.sdk_version,
    environment: payload.environment,
    release: payload.release,
    userIdHash,
    ipHash,
  })

  // 4. Check and send alerts
  await checkAlerts({ projectId, errorId, isNew })

  console.log(`[worker] Processed job ${job.id}: errorId=${errorId} isNew=${isNew}`)
}

// Create worker
const worker = new Worker<JobData>('ingest', processIngestJob, {
  connection,
  concurrency: 10,
})

worker.on('completed', (job) => {
  console.log(`[worker] Job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
  console.error(`[worker] Job ${job?.id} failed:`, err.message)
})

worker.on('error', (err) => {
  console.error('[worker] Worker error:', err)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[worker] SIGTERM received, shutting down gracefully...')
  await worker.close()
  connection.quit()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('[worker] SIGINT received, shutting down...')
  await worker.close()
  connection.quit()
  process.exit(0)
})

console.log('⚡ ErrorKit Worker started. Listening on "ingest" queue...')
