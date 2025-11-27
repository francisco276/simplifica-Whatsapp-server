import { pgTable, text, timestamp, primaryKey } from 'drizzle-orm/pg-core'

export const mondayTokens = pgTable('monday_tokens', {
  userId: text('user_id').notNull(),
  accessToken: text('access_token').notNull(),
  accountId: text('account_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
}, (table) => [
  primaryKey({ columns: [table.userId, table.accountId] })
])
