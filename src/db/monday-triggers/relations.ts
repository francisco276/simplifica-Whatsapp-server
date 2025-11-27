import { relations } from 'drizzle-orm'
import { mondayTriggers } from './tables'
import { workspacesTable } from '@/db/schema'

export const mondayTriggersRelations = relations(mondayTriggers, ({ one }) => ({
  workspace: one(workspacesTable, {
    fields: [mondayTriggers.accountId],
    references: [workspacesTable.id]
  })
}))
