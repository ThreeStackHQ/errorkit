import type { Breadcrumb } from './types'

const MAX_BREADCRUMBS = 20
const breadcrumbs: Breadcrumb[] = []

export function addBreadcrumb(crumb: Breadcrumb): void {
  breadcrumbs.push(crumb)
  if (breadcrumbs.length > MAX_BREADCRUMBS) {
    breadcrumbs.shift()
  }
}

export function getBreadcrumbs(): Breadcrumb[] {
  return [...breadcrumbs]
}

export function initBreadcrumbs(max = MAX_BREADCRUMBS): void {
  // Intercept console methods
  const consoleMethods = ['log', 'warn', 'error', 'info'] as const
  for (const method of consoleMethods) {
    const original = console[method].bind(console)
    console[method] = (...args: unknown[]) => {
      addBreadcrumb({
        type: 'console',
        category: `console.${method}`,
        message: args.map((a) => String(a)).join(' ').slice(0, 200),
        timestamp: new Date().toISOString(),
      })
      original(...args)
    }
  }

  // Intercept click events
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      addBreadcrumb({
        type: 'ui',
        category: 'ui.click',
        message: `${target.tagName?.toLowerCase() ?? 'element'} ${(target.id ? `#${target.id}` : target.className || '').slice(0, 80)}`.trim(),
        timestamp: new Date().toISOString(),
      })
    },
    { capture: true, passive: true }
  )
}
