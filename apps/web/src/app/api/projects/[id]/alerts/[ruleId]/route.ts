import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../../../auth'
import { getDb, projects, alertRules, eq, and } from '@errorkit/db'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; ruleId: string } }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()

  // Verify project ownership
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, params.id), eq(projects.userId, session.user.id)))
    .limit(1)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Verify rule belongs to project
  const [rule] = await db
    .select()
    .from(alertRules)
    .where(and(eq(alertRules.id, params.ruleId), eq(alertRules.projectId, project.id)))
    .limit(1)

  if (!rule) {
    return NextResponse.json({ error: 'Alert rule not found' }, { status: 404 })
  }

  await db.delete(alertRules).where(eq(alertRules.id, params.ruleId))

  return NextResponse.json({ ok: true })
}
