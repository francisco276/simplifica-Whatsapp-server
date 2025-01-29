import { pgTable, timestamp, varchar, text } from 'drizzle-orm/pg-core'

export const workspacesTable = pgTable('workspaces', {
  id: text('id').unique().notNull().primaryKey(),
  name: varchar('name', { length: 500 }).notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull()
})
