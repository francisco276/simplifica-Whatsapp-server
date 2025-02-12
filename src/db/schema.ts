import { pgTable, timestamp, varchar, text, serial, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const workspacesTable = pgTable('workspaces', {
  id: text('id').unique().notNull().primaryKey(),
  name: varchar('name', { length: 500 }).notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().notNull()
})

export const sessionTable = pgTable('sessions', {
  pkId: serial('pkId').primaryKey(),
  sessionId: varchar('sessionId', { length: 128 }).notNull(),
  workspaceId: text('workspaceId')
    .notNull().references(() => workspacesTable.id, { onDelete: 'cascade' }),
  id: varchar('id', { length: 255 }).notNull(),
  data: text('data').notNull()
}, (table) => [
  uniqueIndex('unique_id_per_session_id').on(table.sessionId, table.id),
  uniqueIndex('session_id_index').on(table.sessionId)
])

export const workspacesRelations = relations(workspacesTable, ({ many }) => ({
  sessions: many(sessionTable, {
    relationName: 'workspace_sessions'
  })
}))

export const sessionsRelations = relations(sessionTable, ({ one }) => ({
  workspace: one(workspacesTable, {
    fields: [sessionTable.workspaceId],
    references: [workspacesTable.id],
    relationName: 'workspace_sessions'
  })
}))
