import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core'

// Enums
export const planEnum = pgEnum('plan', ['free', 'pro'])
export const errorStatusEnum = pgEnum('error_status', [
  'unresolved',
  'resolved',
  'ignored',
  'regressed',
])
export const alertTypeEnum = pgEnum('alert_type', ['email', 'slack', 'both'])
export const subscriptionTierEnum = pgEnum('subscription_tier', ['free', 'pro'])

// Users
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Projects
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  dsnKey: varchar('dsn_key', { length: 64 }).notNull().unique(),
  plan: planEnum('plan').default('free').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Errors (grouped)
export const errors = pgTable(
  'errors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    groupingKey: varchar('grouping_key', { length: 64 }).notNull(),
    title: text('title').notNull(),
    culprit: text('culprit').notNull(),
    firstSeen: timestamp('first_seen').defaultNow().notNull(),
    lastSeen: timestamp('last_seen').defaultNow().notNull(),
    eventCount: integer('event_count').default(1).notNull(),
    status: errorStatusEnum('status').default('unresolved').notNull(),
    environment: varchar('environment', { length: 50 }).default('unknown').notNull(),
  },
  (table) => ({
    projectStatusIdx: index('errors_project_status_idx').on(table.projectId, table.status),
    projectGroupingKeyIdx: uniqueIndex('errors_project_grouping_key_idx').on(
      table.projectId,
      table.groupingKey
    ),
  })
)

// Error events (individual occurrences)
export const errorEvents = pgTable(
  'error_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    errorId: uuid('error_id')
      .notNull()
      .references(() => errors.id, { onDelete: 'cascade' }),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    timestamp: timestamp('timestamp').defaultNow().notNull(),
    payload: jsonb('payload').notNull(),
    sdkVersion: varchar('sdk_version', { length: 50 }),
    environment: varchar('environment', { length: 50 }),
    release: varchar('release', { length: 100 }),
    userIdHash: varchar('user_id_hash', { length: 64 }),
    ipHash: varchar('ip_hash', { length: 64 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    errorIdIdx: index('error_events_error_id_idx').on(table.errorId),
    projectTimestampIdx: index('error_events_project_timestamp_idx').on(
      table.projectId,
      table.timestamp
    ),
  })
)

// Source map files
export const sourceMapFiles = pgTable('source_map_files', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  release: varchar('release', { length: 100 }).notNull(),
  filename: varchar('filename', { length: 500 }).notNull(),
  s3Key: varchar('s3_key', { length: 1000 }).notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
})

// Alert rules
export const alertRules = pgTable('alert_rules', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  type: alertTypeEnum('type').notNull(),
  email: varchar('email', { length: 255 }),
  slackUrl: text('slack_url'),
  cooldownMinutes: integer('cooldown_minutes').default(60).notNull(),
  notifyOnNew: boolean('notify_on_new').default(true).notNull(),
  thresholdCount: integer('threshold_count'),
  thresholdPeriodMinutes: integer('threshold_period_minutes'),
})

// Alert history
export const alertHistory = pgTable('alert_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  errorId: uuid('error_id')
    .notNull()
    .references(() => errors.id, { onDelete: 'cascade' }),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  alertRuleId: uuid('alert_rule_id')
    .notNull()
    .references(() => alertRules.id, { onDelete: 'cascade' }),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
})

// Subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  tier: subscriptionTierEnum('tier').default('free').notNull(),
  status: varchar('status', { length: 50 }).default('active').notNull(),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  currentPeriodEnd: timestamp('current_period_end'),
})

// Type exports
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type Error = typeof errors.$inferSelect
export type NewError = typeof errors.$inferInsert
export type ErrorEvent = typeof errorEvents.$inferSelect
export type NewErrorEvent = typeof errorEvents.$inferInsert
export type SourceMapFile = typeof sourceMapFiles.$inferSelect
export type NewSourceMapFile = typeof sourceMapFiles.$inferInsert
export type AlertRule = typeof alertRules.$inferSelect
export type NewAlertRule = typeof alertRules.$inferInsert
export type AlertHistory = typeof alertHistory.$inferSelect
export type NewAlertHistory = typeof alertHistory.$inferInsert
export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert
