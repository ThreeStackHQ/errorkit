import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../../auth'
import { getDb, projects, alertRules, eq, and } from '@errorkit/db'
import { z } from 'zod'

const createAlertSchema = z.object({
  type: z.enum(['email', 'slack', 'both']),
  email: z.string().email().optional(),
  slackUrl: z.string().url().optional(),
  cooldownMinutes: z.number().int().min(1).max(10080).default(60),
  notifyOnNew: z.boolean().default(true),
  thresholdCount: z.number().int().min(1).optional(),
  thresholdPeriodMinutes: z.number().int().min(1).optional(),
})

async function getOwnedProject(projectId: string, userId: string) {
  const db = getDb()
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1)
  return project
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const project = await getOwnedProject(params.id, session.user.id)
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const db = getDb()
  const rules = await db
    .select()
    .from(alertRules)
    .where(eq(alertRules.projectId, project.id))

  return NextResponse.json({ alertRules: rules })
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const project = await getOwnedProject(params.id, session.user.id)
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const body = await req.json()
  const parsed = createAlertSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
  }

  const db = getDb()
  const [rule] = await db
    .insert(alertRules)
    .values({
      projectId: project.id,
      ...parsed.data,
    })
    .returning()

  return NextResponse.json({ alertRule: rule }, { status: 201 })
}
