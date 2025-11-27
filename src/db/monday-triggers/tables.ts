import { pgTable, text, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'
import { workspacesTable } from '@/db/schema'

export const EventsTypeEnum = pgEnum('event_type', ['new_contact', 'new_message'])

export const mondayTriggers = pgTable('monday_triggers', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  webhookUrl: text('webhook_url').notNull(),
  accountId: text('account_id').notNull()
    .references(() => workspacesTable.id, { onDelete: 'cascade' }),
  sessionId: text('session_id'),
  eventType: EventsTypeEnum('event_type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
})
