import { and, eq } from 'drizzle-orm'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { db } from '@/db'
import { EventsTypeEnum, mondayTriggers } from '@/db/monday-triggers'

export type MondayTrigger = InferSelectModel<typeof mondayTriggers>
export type NewMondayTrigger = InferInsertModel<typeof mondayTriggers>
export type EventTypes = typeof EventsTypeEnum.enumValues[number]

export interface TriggetDefinition {
  userId: string
  accountId: string
  sessionId?: string
  webhookUrl: string
  eventType: EventTypes
}

export class MondayTriggerService {
  async create (data: TriggetDefinition): Promise<MondayTrigger> {
    const [trigger] = await db
      .insert(mondayTriggers)
      .values({
        userId: data.userId,
        accountId: data.accountId,
        sessionId: data.sessionId,
        webhookUrl: data.webhookUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
        eventType: data.eventType ?? 'new_message'
      })
      .returning()

    return trigger
  }

  async getTriggersByUserId (userId: string, accountId: string): Promise<MondayTrigger[]> {
    const triggers = await db
      .select()
      .from(mondayTriggers)
      .where(and(
        eq(mondayTriggers.userId, userId),
        eq(mondayTriggers.accountId, accountId)
      ))

    return triggers
  }

  async deleteById (id: string): Promise<MondayTrigger> {
    const [deleted] = await db
      .delete(mondayTriggers)
      .where(eq(mondayTriggers.id, id))
      .returning()

    return deleted
  }
}

export const mondayTriggerService = new MondayTriggerService()
