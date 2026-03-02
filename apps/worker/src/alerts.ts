import { getDb, alertRules, alertHistory, errors, projects, eq, and, gte } from '@errorkit/db'
import { Resend } from 'resend'

/** Escape HTML special chars to prevent XSS in email templates (SEC-009) */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

const resend = new Resend(process.env['RESEND_API_KEY'])
const APP_URL = process.env['NEXT_PUBLIC_APP_URL'] ?? 'https://errorkit.threestack.io'

interface AlertContext {
  projectId: string
  errorId: string
  isNew: boolean
}

export async function checkAlerts(ctx: AlertContext): Promise<void> {
  const { projectId, errorId, isNew } = ctx
  const db = getDb()

  // Load alert rules for project
  const rules = await db
    .select()
    .from(alertRules)
    .where(eq(alertRules.projectId, projectId))

  if (rules.length === 0) return

  // Load error details
  const [errorRecord] = await db
    .select({ title: errors.title, culprit: errors.culprit })
    .from(errors)
    .where(eq(errors.id, errorId))
    .limit(1)

  if (!errorRecord) return

  const [project] = await db
    .select({ name: projects.name })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1)

  if (!project) return

  for (const rule of rules) {
    try {
      // BUG-001 FIX: Determine whether this rule should fire.
      // A rule fires if:
      //   (a) notifyOnNew=true and this is a brand-new error, OR
      //   (b) thresholdCount is configured (threshold-based alerting for recurring errors)
      // Without either condition we skip — prevents alerting on every recurring event
      // when no threshold is configured.
      const shouldAlert = (rule.notifyOnNew && isNew) || !!rule.thresholdCount
      if (!shouldAlert) continue

      // Check cooldown via alert_history
      const cooldownStart = new Date(Date.now() - rule.cooldownMinutes * 60 * 1000)
      const [recentAlert] = await db
        .select()
        .from(alertHistory)
        .where(
          and(
            eq(alertHistory.alertRuleId, rule.id),
            eq(alertHistory.errorId, errorId),
            gte(alertHistory.sentAt, cooldownStart)
          )
        )
        .limit(1)

      if (recentAlert) {
        continue // In cooldown, skip
      }

      // Send alerts
      if (rule.type === 'email' || rule.type === 'both') {
        if (rule.email) {
          await sendEmailAlert({
            to: rule.email,
            projectName: project.name,
            errorTitle: errorRecord.title,
            errorId,
            projectId,
            culprit: errorRecord.culprit,
          })
        }
      }

      if (rule.type === 'slack' || rule.type === 'both') {
        if (rule.slackUrl) {
          await sendSlackAlert({
            webhookUrl: rule.slackUrl,
            projectName: project.name,
            errorTitle: errorRecord.title,
            errorId,
            projectId,
            culprit: errorRecord.culprit,
          })
        }
      }

      // Record alert sent
      await db.insert(alertHistory).values({
        errorId,
        projectId,
        alertRuleId: rule.id,
      })
    } catch (err) {
      console.error(`[alerts] Failed to send alert for rule ${rule.id}:`, err)
    }
  }
}

interface EmailPayload {
  to: string
  projectName: string
  errorTitle: string
  errorId: string
  projectId: string
  culprit: string
}

async function sendEmailAlert(payload: EmailPayload): Promise<void> {
  const { to, projectName, errorTitle, errorId, projectId, culprit } = payload
  const dashboardUrl = `${APP_URL}/dashboard/${projectId}/errors/${errorId}`

  // SEC-009: Escape user-controlled strings before embedding in HTML
  const safeProjectName = escapeHtml(projectName)
  const safeErrorTitle = escapeHtml(errorTitle)
  const safeCulprit = escapeHtml(culprit)

  await resend.emails.send({
    from: process.env['RESEND_FROM_EMAIL'] ?? 'alerts@errorkit.threestack.io',
    to,
    subject: `New error in ${safeProjectName}: ${safeErrorTitle}`,
    html: `
      <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ededed; padding: 32px; border-radius: 12px;">
        <div style="margin-bottom: 24px;">
          <span style="background: linear-gradient(135deg, #ef4444, #f97316); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 24px; font-weight: bold;">⚡ ErrorKit</span>
        </div>
        <h2 style="color: #fff; font-size: 20px; margin-bottom: 8px;">New error detected</h2>
        <p style="color: #9ca3af; margin-bottom: 16px;">A new error was captured in <strong style="color: #fff;">${safeProjectName}</strong>.</p>
        
        <div style="background: #1a1a1a; border: 1px solid #333; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="color: #f87171; font-weight: 600; font-size: 15px; margin: 0 0 0 8px;">${safeErrorTitle}</p>
          <p style="color: #6b7280; font-size: 13px; font-family: monospace; margin: 0;">${safeCulprit}</p>
        </div>
        
        <a href="${dashboardUrl}" style="display: inline-block; background: #dc2626; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600;">
          View Error →
        </a>
        
        <p style="color: #4b5563; font-size: 12px; margin-top: 24px;">
          You're receiving this because you set up an alert rule in ErrorKit. 
          <a href="${APP_URL}/dashboard/${projectId}/alerts" style="color: #6b7280;">Manage alerts</a>
        </p>
      </div>
    `,
  })
}

interface SlackPayload {
  webhookUrl: string
  projectName: string
  errorTitle: string
  errorId: string
  projectId: string
  culprit: string
}

async function sendSlackAlert(payload: SlackPayload): Promise<void> {
  const { webhookUrl, projectName, errorTitle, errorId, projectId, culprit } = payload
  const dashboardUrl = `${APP_URL}/dashboard/${projectId}/errors/${errorId}`

  const blocks = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `⚡ New error in ${projectName}`,
        emoji: true,
      },
    },
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Error:*\n\`${errorTitle}\``,
        },
        {
          type: 'mrkdwn',
          text: `*Location:*\n${culprit}`,
        },
      ],
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: 'View Error →' },
          url: dashboardUrl,
          style: 'danger',
        },
      ],
    },
  ]

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blocks }),
  })

  if (!res.ok) {
    throw new Error(`Slack webhook failed: ${res.status}`)
  }
}
