import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../../auth'
import { getDb, projects, sourceMapFiles, eq, and } from '@errorkit/db'
import { uploadFile } from '../../../../../lib/storage'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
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

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const release = formData.get('release') as string | null

  if (!file || !release) {
    return NextResponse.json({ error: 'file and release are required' }, { status: 400 })
  }

  const filename = file.name
  const s3Key = `sourcemaps/${project.id}/${release}/${filename}`
  const buffer = Buffer.from(await file.arrayBuffer())

  await uploadFile(s3Key, buffer, 'application/json')

  const [record] = await db
    .insert(sourceMapFiles)
    .values({
      projectId: project.id,
      release,
      filename,
      s3Key,
    })
    .returning()

  return NextResponse.json({
    id: record!.id,
    filename: record!.filename,
    release: record!.release,
    uploaded_at: record!.uploadedAt,
  }, { status: 201 })
}
