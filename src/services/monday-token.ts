import { and, eq } from 'drizzle-orm'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { db } from '@/db'
import { mondayTokens } from '@/db/monday-tokens'

export type MondayToken = InferSelectModel<typeof mondayTokens>
export type NewMondayToken = InferInsertModel<typeof mondayTokens>

export interface MondaTokenInput {
  userId: string
  accessToken: string
  accountId: string
}

export class MondayTokenService {
  async upsert (data: MondaTokenInput): Promise<MondayToken> {
    const [integration] = await db
      .insert(mondayTokens)
      .values({
        userId: data.userId,
        accessToken: data.accessToken,
        accountId: data.accountId,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: [mondayTokens.userId, mondayTokens.accountId],
        set: {
          accessToken: data.accessToken,
          updatedAt: new Date()
        }
      })
      .returning()

    return integration
  }

  async getByUserId (userId: string, accountId: string): Promise<MondayToken> {
    const [integration] = await db
      .select()
      .from(mondayTokens)
      .where(and(
        eq(mondayTokens.userId, userId),
        eq(mondayTokens.accountId, accountId)
      ))
      .limit(1)

    return integration
  }

  async deleteByUserId (userId: string): Promise<MondayToken> {
    const [deleted] = await db
      .delete(mondayTokens)
      .where(eq(mondayTokens.userId, userId))
      .returning()

    return deleted
  }

  async exists (userId: string, accountId: string): Promise<boolean> {
    const integration = await this.getByUserId(userId, accountId)
    return integration !== null && integration !== undefined
  }
}

export const mondayTokenService = new MondayTokenService()
