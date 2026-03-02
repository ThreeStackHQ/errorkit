import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { getDb, projects, eq } from '@errorkit/db'
import { z } from 'zod'
import { nanoid } from 'nanoid'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, session.user.id))

  return NextResponse.json({ projects: userProjects })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const db = getDb()
  const dsnKey = nanoid(32)

  const [project] = await db
    .insert(projects)
    .values({
      userId: session.user.id,
      name: parsed.data.name,
      dsnKey,
    })
    .returning()

  return NextResponse.json({ project }, { status: 201 })
}
