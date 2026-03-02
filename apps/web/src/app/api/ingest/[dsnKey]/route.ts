import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getDb, projects, errorEvents, subscriptions, eq, and, gte, count } from '@errorkit/db'
import { getIngestQueue } from '../../../../lib/queue'
import { redisIncr, redisExpire } from '../../../../lib/redis'
import { createHash } from 'crypto'
import { PLANS } from '../../../../lib/stripe'

const MAX_PAYLOAD_SIZE = 1024 * 1024 // 1MB

const stackFrameSchema = z.object({
  file: z.string().optional(),
  line: z.number().optional(),
  col: z.number().optional(),
  function: z.string().optional(),
  context_line: z.string().optional(),
})

const breadcrumbSchema = z.object({
  type: z.string().optional(),
  category: z.string().optional(),
  message: z.string().optional(),
  timestamp: z.string().optional(),
})

const ingestSchema = z.object({
  message: z.string().min(1).max(2000),
  level: z.enum(['debug', 'info', 'warning', 'error', 'fatal']).optional().default('error'),
  stack_trace: z.array(stackFrameSchema).optional().default([]),
  breadcrumbs: z.array(breadcrumbSchema).optional().default([]),
  user: z.object({
    id: z.string().optional(),
    email: z.string().optional(),
  }).optional(),
  request: z.object({
    url: z.string().optional(),
    method: z.string().optional(),
    headers_subset: z.record(z.string()).optional(),
  }).optional(),
  tags: z.record(z.string()).optional().default({}),
  extra: z.record(z.unknown()).optional().default({}),
  environment: z.string().optional().default('production'),
  release: z.string().optional(),
  sdk_version: z.string().optional(),
})

const TIER_LIMITS: Record<string, number> = {
  free: PLANS.free.events,
  pro: PLANS.pro.events,
}

export async function POST(
  req: NextRequest,
  { params }: { params: { dsnKey: string } }
) {
  // 1MB size check — check header first for fast-path rejection
  const contentLength = req.headers.get('content-length')
  if (contentLength && parseInt(contentLength) > MAX_PAYLOAD_SIZE) {
    return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
  }

  const { dsnKey } = params

  try {
    const db = getDb()

    // Look up project by dsn_key
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.dsnKey, dsnKey))
      .limit(1)

    if (!project) {
      return NextResponse.json({ error: 'Invalid DSN key' }, { status: 404 })
    }

    // Rate limiting: Redis INCR with 60s TTL
    const rlKey = `rl:ingest:${project.id}`
    const current = await redisIncr(rlKey)
    if (current === 1) {
      await redisExpire(rlKey, 60)
    }
    if (current > 1000) {
      // 1000 events per minute max
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    // Check monthly quota
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, project.userId))
      .limit(1)

    const tier = sub?.tier ?? 'free'
    const limit = TIER_LIMITS[tier] ?? TIER_LIMITS['free']!

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [{ value: monthlyCount }] = await db
      .select({ value: count() })
      .from(errorEvents)
      .where(
        and(
          eq(errorEvents.projectId, project.id),
          gte(errorEvents.createdAt, startOfMonth)
        )
      )

    if (monthlyCount >= limit) {
      return NextResponse.json(
        {
          error: 'quota_exceeded',
          upgrade_url: 'https://errorkit.threestack.io/pricing',
        },
        { status: 429 }
      )
    }

    // Parse and validate payload — also enforce body size limit via ArrayBuffer
    // (catches clients that omit the content-length header)
    let body: unknown
    try {
      const rawBuffer = await req.arrayBuffer()
      if (rawBuffer.byteLength > MAX_PAYLOAD_SIZE) {
        return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
      }
      body = JSON.parse(new TextDecoder().decode(rawBuffer))
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    const parsed = ingestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 })
    }

    // Enqueue job
    const queue = getIngestQueue()
    await queue.add('process-error', {
      projectId: project.id,
      dsnKey,
      payload: parsed.data,
      receivedAt: new Date().toISOString(),
    })

    return NextResponse.json({ ok: true }, { status: 202 })
  } catch (err) {
    console.error('[ingest]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
