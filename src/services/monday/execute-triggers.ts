import { and, eq, InferSelectModel } from 'drizzle-orm'
import { db } from '@/db'
import { EventsTypeEnum, mondayTriggers } from '@/db/schema'
import { triggerMondayIntegration } from './triggers-service'

export type EventTypes = typeof EventsTypeEnum.enumValues[number]
export type TriggerEvent = InferSelectModel<typeof mondayTriggers>

export class ExecuteTriggers {
  accountId: string
  sessionId: string

  constructor (accountId: string, sessionId: string) {
    this.accountId = accountId
    this.sessionId = sessionId
  }

  async handleEvent (eventType: EventTypes, eventData: any): Promise<any> {
    try {
      const triggers = await this.getTriggersForEvent(eventType)

      if (triggers.length === 0) {
        console.log(`No triggers found for event: ${eventType}`)
        return
      }

      const results = await Promise.allSettled(
        triggers.map(async trigger => await this.executeTrigger(trigger.webhookUrl, eventData))
      )

      return results
    } catch (error) {
      console.error('Error handling event:', error)
      throw error
    }
  }

  async getTriggersForEvent (eventType: EventTypes): Promise<TriggerEvent[]> {
    try {
      const filters = [
        eq(mondayTriggers.accountId, this.accountId),
        eq(mondayTriggers.eventType, eventType)
      ]

      if (eventType === 'new_message') {
        filters.push(eq(mondayTriggers.sessionId, this.sessionId))
      }

      const triggers = await db
        .select()
        .from(mondayTriggers)
        .where(
          and(
            ...filters
          )
        )
      return triggers
    } catch (error) {
      console.error('Error fetching triggers:', error)
      throw error
    }
  }

  async executeTrigger (webhook: string, eventData: any): Promise<void> {
    try {
      await triggerMondayIntegration(webhook, eventData)
    } catch (error) {
      console.error('Error executing trigger', error)
      throw error
    }
  }
}
