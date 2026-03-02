import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

let _r2Client: S3Client | null = null

export function getR2Client(): S3Client {
  if (!_r2Client) {
    const accountId = process.env['R2_ACCOUNT_ID']
    const accessKeyId = process.env['R2_ACCESS_KEY_ID']
    const secretAccessKey = process.env['R2_SECRET_ACCESS_KEY']

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error('R2 credentials are not configured')
    }

    _r2Client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    })
  }
  return _r2Client
}

export async function uploadFile(
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  const client = getR2Client()
  const bucket = process.env['R2_BUCKET_NAME']
  if (!bucket) throw new Error('R2_BUCKET_NAME is not set')

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  )
}

export async function getPresignedUrl(key: string, expiresIn = 3600): Promise<string> {
  const client = getR2Client()
  const bucket = process.env['R2_BUCKET_NAME']
  if (!bucket) throw new Error('R2_BUCKET_NAME is not set')

  const command = new GetObjectCommand({ Bucket: bucket, Key: key })
  return getSignedUrl(client, command, { expiresIn })
}
