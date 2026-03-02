import type { ErrorKitConfig, ErrorKitEvent, User } from './types'
import { sendEvent } from './api'
import { addBreadcrumb, getBreadcrumbs, initBreadcrumbs } from './breadcrumbs'

const SDK_VERSION = '0.1.0'

let config: ErrorKitConfig | null = null
let currentUser: User | null = null
let initialized = false

export function init(cfg: ErrorKitConfig): void {
  if (initialized) return
  config = cfg
  initialized = true

  initBreadcrumbs(cfg.maxBreadcrumbs ?? 20)

  // Auto-capture global errors
  window.onerror = (message, source, lineno, colno, error) => {
    capture(error ?? String(message), {
      extra: { source, lineno, colno },
    })
    return false
  }

  // Auto-capture unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason))
    capture(error, { tags: { type: 'unhandledrejection' } })
  })
}

export function setUser(user: User): void {
  currentUser = user
}

export function capture(
  error: Error | string,
  opts?: {
    tags?: Record<string, string>
    user?: User
    extra?: Record<string, unknown>
  }
): void {
  if (!config) {
    console.warn('[ErrorKit] Call init() before capture()')
    return
  }

  const message = typeof error === 'string' ? error : error.message
  const stack = typeof error === 'object' && error.stack ? error.stack : ''

  const stackTrace = parseStack(stack)

  const event: ErrorKitEvent = {
    message,
    level: 'error',
    stack_trace: stackTrace,
    breadcrumbs: getBreadcrumbs(),
    user: opts?.user ?? currentUser ?? undefined,
    request: {
      url: window.location.href,
      method: 'GET',
    },
    tags: opts?.tags ?? {},
    extra: opts?.extra ?? {},
    environment: config.environment ?? 'production',
    release: config.release,
    sdk_version: SDK_VERSION,
  }

  const finalEvent = config.beforeSend ? config.beforeSend(event) : event
  if (!finalEvent) return

  // Fire and forget (don't block)
  sendEvent(config.dsn, finalEvent).catch(() => {
    // Silently fail — never crash the app
  })

  addBreadcrumb({
    type: 'error',
    category: 'errorkit.capture',
    message: `Captured: ${message.slice(0, 100)}`,
    timestamp: new Date().toISOString(),
  })
}

function parseStack(stack: string): ErrorKitEvent['stack_trace'] {
  if (!stack) return []

  const lines = stack.split('\n').slice(1) // skip first line (error message)
  return lines
    .slice(0, 10)
    .map((line) => {
      // Chrome: "    at functionName (file.js:line:col)"
      // Firefox: "functionName@file.js:line:col"
      const chromeMatch = line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/)
      const firefoxMatch = line.match(/(.+?)@(.+?):(\d+):(\d+)/)
      const match = chromeMatch ?? firefoxMatch
      if (!match) return null

      return {
        function: match[1] ?? '<anonymous>',
        file: match[2] ?? '<unknown>',
        line: parseInt(match[3] ?? '0', 10),
        col: parseInt(match[4] ?? '0', 10),
      }
    })
    .filter((f): f is NonNullable<typeof f> => f !== null)
}

// Auto-init from data-dsn attribute
if (typeof document !== 'undefined') {
  const scripts = document.querySelectorAll('script[data-dsn]')
  scripts.forEach((script) => {
    const dsn = script.getAttribute('data-dsn')
    const environment = script.getAttribute('data-environment') ?? undefined
    const release = script.getAttribute('data-release') ?? undefined
    if (dsn) {
      init({ dsn, environment, release })
    }
  })
}

export type { ErrorKitConfig, User }
