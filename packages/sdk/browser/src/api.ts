import type { ErrorKitEvent } from './types'

function parseDsn(dsn: string): { endpoint: string; dsnKey: string } {
  // DSN format: https://DSN_KEY@host/ingest/DSN_KEY
  // Or simple: https://errorkit.threestack.io/api/ingest/DSN_KEY
  // We'll treat dsn as the full ingest URL or extract from it
  const url = new URL(dsn)
  const parts = url.pathname.split('/')
  const dsnKey = parts[parts.length - 1] ?? ''
  const endpoint = `${url.origin}/api/ingest/${dsnKey}`
  return { endpoint, dsnKey }
}

export async function sendEvent(dsn: string, event: ErrorKitEvent, retries = 1): Promise<void> {
  const { endpoint } = parseDsn(dsn)

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
        keepalive: true,
      })
      if (res.ok || res.status === 202) return
      if (res.status >= 400 && res.status < 500) return // don't retry 4xx
    } catch (_) {
      if (attempt === retries) throw _
      await new Promise((r) => setTimeout(r, 1000))
    }
  }
}
