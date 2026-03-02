import { AsyncLocalStorage } from 'async_hooks'
import { createHash } from 'crypto'
import type { IncomingMessage, ServerResponse } from 'http'

const SDK_VERSION = '0.1.0'

// Types
export interface User {
  id?: string
  email?: string
  name?: string
}

export interface ErrorKitConfig {
  dsn: string
  environment?: string
  release?: string
}

interface StackFrame {
  file?: string
  line?: number
  col?: number
  function?: string
  context_line?: string
}

interface ErrorKitEvent {
  message: string
  level: 'info' | 'warning' | 'error' | 'fatal'
  stack_trace: StackFrame[]
  breadcrumbs: unknown[]
  user?: User
  request?: {
    url?: string
    method?: string
    headers_subset?: Record<string, string>
  }
  tags: Record<string, string>
  extra: Record<string, unknown>
  environment: string
  release?: string
  sdk_version: string
}

// AsyncLocalStorage for per-request user context
const userStorage = new AsyncLocalStorage<User | null>()

let _config: ErrorKitConfig | null = null
let _initialized = false

export function init(cfg: ErrorKitConfig): void {
  if (_initialized) return
  _config = cfg
  _initialized = true

  // Auto-capture unhandled rejections
  process.on('unhandledRejection', (reason) => {
    const error = reason instanceof Error ? reason : new Error(String(reason))
    captureException(error, { tags: { type: 'unhandledRejection' } }).catch(() => {})
    // Don't exit — let the process handle it
  })

  // Auto-capture uncaught exceptions
  process.on('uncaughtException', (error) => {
    captureException(error, { tags: { type: 'uncaughtException' } })
      .catch(() => {})
      .finally(() => {
        process.exit(1)
      })
  })
}

export function setUser(user: User): void {
  userStorage.enterWith(user)
}

export async function captureException(
  error: Error,
  opts?: {
    user?: User
    tags?: Record<string, string>
    req?: IncomingMessage
  }
): Promise<void> {
  if (!_config) return

  const stackTrace = parseStack(error.stack ?? '')
  const contextUser = opts?.user ?? userStorage.getStore() ?? undefined

  const event: ErrorKitEvent = {
    message: error.message,
    level: 'error',
    stack_trace: stackTrace,
    breadcrumbs: [],
    user: contextUser,
    request: opts?.req ? extractRequestInfo(opts.req) : undefined,
    tags: opts?.tags ?? {},
    extra: { name: error.name },
    environment: _config.environment ?? 'production',
    release: _config.release,
    sdk_version: SDK_VERSION,
  }

  await sendEvent(event)
}

export async function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info'
): Promise<void> {
  if (!_config) return

  const event: ErrorKitEvent = {
    message,
    level,
    stack_trace: [],
    breadcrumbs: [],
    user: userStorage.getStore() ?? undefined,
    tags: {},
    extra: {},
    environment: _config.environment ?? 'production',
    release: _config.release,
    sdk_version: SDK_VERSION,
  }

  await sendEvent(event)
}

// Express error handler middleware
export function expressErrorHandler() {
  return function errorHandler(
    err: Error,
    req: IncomingMessage & { url?: string; method?: string },
    _res: ServerResponse,
    next: (err?: unknown) => void
  ) {
    captureException(err, { req }).catch(() => {})
    next(err)
  }
}

// Next.js API route wrapper
export function withErrorKit<T>(
  handler: (req: IncomingMessage, res: ServerResponse) => Promise<T>
) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<T | void> => {
    try {
      return await handler(req, res)
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      await captureException(error, { req }).catch(() => {})
      throw err
    }
  }
}

// Helper: parse stack trace
function parseStack(stack: string): StackFrame[] {
  if (!stack) return []
  const lines = stack.split('\n').slice(1)
  const frames: StackFrame[] = []
  for (const line of lines.slice(0, 10)) {
    const m4 = line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/)
    if (m4) {
      frames.push({
        function: m4[1] ?? undefined,
        file: m4[2] ?? undefined,
        line: parseInt(m4[3] ?? '0', 10),
        col: parseInt(m4[4] ?? '0', 10),
      })
      continue
    }
    const m3 = line.match(/at\s+(.+?):(\d+):(\d+)/)
    if (m3) {
      frames.push({
        file: m3[1] ?? undefined,
        line: parseInt(m3[2] ?? '0', 10),
        col: parseInt(m3[3] ?? '0', 10),
      })
    }
  }
  return frames
}

// Helper: extract safe request info
function extractRequestInfo(req: IncomingMessage): ErrorKitEvent['request'] {
  const safeHeaders: Record<string, string> = {}
  const allowedHeaders = ['user-agent', 'referer', 'content-type', 'accept-language']
  for (const h of allowedHeaders) {
    const val = req.headers[h]
    if (typeof val === 'string') safeHeaders[h] = val
  }

  return {
    url: req.url,
    method: req.method,
    headers_subset: safeHeaders,
  }
}

// Helper: send event to ErrorKit ingest
async function sendEvent(event: ErrorKitEvent): Promise<void> {
  if (!_config) return

  const dsn = _config.dsn
  // Extract DSN key from URL
  const url = new URL(dsn)
  const parts = url.pathname.split('/')
  const dsnKey = parts[parts.length - 1] ?? ''
  const endpoint = `${url.origin}/api/ingest/${dsnKey}`

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    })
    if (!res.ok && res.status !== 202) {
      console.error(`[ErrorKit] Failed to send event: ${res.status}`)
    }
  } catch (err) {
    // Retry once
    try {
      await new Promise((r) => setTimeout(r, 1000))
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      })
    } catch {
      // Silently fail — never crash the app
    }
  }
}
