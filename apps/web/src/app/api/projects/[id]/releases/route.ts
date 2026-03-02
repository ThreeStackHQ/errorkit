import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../../auth'
import { getDb, projects, sourceMapFiles, eq, and } from '@errorkit/db'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, params.id), eq(projects.userId, session.user.id)))
    .limit(1)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const releases = await db
    .selectDistinct({ release: sourceMapFiles.release })
    .from(sourceMapFiles)
    .where(eq(sourceMapFiles.projectId, project.id))

  return NextResponse.json({ releases: releases.map((r) => r.release) })
}
