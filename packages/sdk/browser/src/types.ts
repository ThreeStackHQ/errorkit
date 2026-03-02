export interface StackFrame {
  file?: string
  line?: number
  col?: number
  function?: string
  context_line?: string
}

export interface Breadcrumb {
  type?: string
  category?: string
  message?: string
  timestamp: string
}

export interface User {
  id?: string
  email?: string
  name?: string
}

export interface ErrorKitEvent {
  message: string
  level: 'debug' | 'info' | 'warning' | 'error' | 'fatal'
  stack_trace: StackFrame[]
  breadcrumbs: Breadcrumb[]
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

export interface ErrorKitConfig {
  dsn: string
  environment?: string
  release?: string
  maxBreadcrumbs?: number
  beforeSend?: (event: ErrorKitEvent) => ErrorKitEvent | null
}
