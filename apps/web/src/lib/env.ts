/**
 * Startup environment variable validation.
 * This module validates all required env vars at boot time so the app fails
 * fast with a clear error instead of crashing obscurely at runtime.
 */

interface EnvSpec {
  name: string
  required: boolean
  description: string
}

const ENV_VARS: EnvSpec[] = [
  // Auth
  { name: 'AUTH_SECRET', required: true, description: 'NextAuth JWT secret (min 32 chars)' },

  // Database
  { name: 'DATABASE_URL', required: true, description: 'PostgreSQL connection string' },

  // Redis
  { name: 'REDIS_URL', required: true, description: 'Redis connection URL for rate limiting and queues' },

  // Stripe
  { name: 'STRIPE_SECRET_KEY', required: true, description: 'Stripe secret API key' },
  { name: 'STRIPE_WEBHOOK_SECRET', required: true, description: 'Stripe webhook endpoint signing secret' },
  { name: 'STRIPE_PRICE_PRO', required: true, description: 'Stripe Price ID for the Pro plan' },

  // Cloudflare R2
  { name: 'R2_ACCOUNT_ID', required: true, description: 'Cloudflare account ID for R2' },
  { name: 'R2_ACCESS_KEY_ID', required: true, description: 'R2 access key ID' },
  { name: 'R2_SECRET_ACCESS_KEY', required: true, description: 'R2 secret access key' },
  { name: 'R2_BUCKET_NAME', required: true, description: 'R2 bucket name for source maps' },

  // Resend (optional — worker uses it, web doesn't directly)
  { name: 'NEXT_PUBLIC_APP_URL', required: false, description: 'Public app URL (e.g. https://errorkit.threestack.io)' },
]

export function validateEnv(): void {
  const missing: string[] = []
  const warnings: string[] = []

  for (const spec of ENV_VARS) {
    const value = process.env[spec.name]
    if (!value || value.trim() === '') {
      if (spec.required) {
        missing.push(`  ❌ ${spec.name}: ${spec.description}`)
      } else {
        warnings.push(`  ⚠️  ${spec.name} (optional): ${spec.description}`)
      }
    }
  }

  // Extra validation
  const authSecret = process.env['AUTH_SECRET']
  if (authSecret && authSecret.length < 32) {
    missing.push('  ❌ AUTH_SECRET: must be at least 32 characters long')
  }

  if (warnings.length > 0) {
    console.warn('[env] Optional env vars not set:\n' + warnings.join('\n'))
  }

  if (missing.length > 0) {
    const msg = '[env] Missing required environment variables:\n' + missing.join('\n')
    console.error(msg)
    throw new Error(msg)
  }

  console.log('[env] ✅ All required environment variables are set')
}

// Auto-validate in non-test environments
if (process.env['NODE_ENV'] !== 'test') {
  // Only validate server-side (avoid running in browser bundle)
  if (typeof window === 'undefined') {
    try {
      validateEnv()
    } catch (err) {
      // In development: warn but don't crash the dev server
      if (process.env['NODE_ENV'] === 'development') {
        console.warn('[env] Skipping strict validation in development mode')
      } else {
        throw err
      }
    }
  }
}
