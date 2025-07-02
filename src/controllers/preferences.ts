import type { FastifyRequest, FastifyReply } from 'fastify'
import { UserPreferencesConfig } from '@/types/preferences'
import { db } from '@/db'
import { preferencesTable } from '@/db/schema'
import { and, eq } from 'drizzle-orm'

interface UpdatePreferencesBody {
  userId: string
  workspaceId: string
  config: Partial<UserPreferencesConfig>
}

interface GetPreferencesBody {
  userId: string
  workspaceId: string
}

export const get = async (request: FastifyRequest<{ Body: GetPreferencesBody }>, reply: FastifyReply): Promise<any> => {
  try {
    const { workspaceId, userId } = request.body
    const [preferences] = await db
      .select()
      .from(preferencesTable)
      .where(and(
        eq(preferencesTable.userId, userId),
        eq(preferencesTable.workspaceId, workspaceId)
      ))
    if (preferences === undefined) {
      const [preferences] = await db
        .insert(preferencesTable)
        .values({
          userId,
          workspaceId
        })
        .returning()
      return await reply.status(200).send(preferences.config)
    }

    return await reply.status(200).send(preferences.config)
  } catch (error) {
    request.log.error(error)
    return await reply.code(500).send({ message: 'Failed to retrieve preferences' })
  }
}

export const update = async (request: FastifyRequest<{ Body: UpdatePreferencesBody }>, reply: FastifyReply): Promise<any> => {
  const { userId, workspaceId, config: newConfigPartial } = request.body

  try {
    let [userPrefs] = await db
      .select()
      .from(preferencesTable)
      .where(and(
        eq(preferencesTable.userId, userId),
        eq(preferencesTable.workspaceId, workspaceId)
      ))

    if (userPrefs === undefined) {
      [userPrefs] = await db
        .insert(preferencesTable)
        .values({
          userId,
          workspaceId
        })
        .returning()
    }

    const mergedConfig: UserPreferencesConfig = {
      ...userPrefs.config,
      ...newConfigPartial,
      notifications: {
        ...userPrefs.config.notifications,
        ...(newConfigPartial.notifications ?? {})
      }
    }

    const [updatedPreference] = await db
      .update(preferencesTable)
      .set({ config: mergedConfig })
      .where(and(
        eq(preferencesTable.userId, userId),
        eq(preferencesTable.workspaceId, workspaceId)
      )).returning()

    return await reply.code(200).send(updatedPreference.config)
  } catch (error) {
    console.log({ error })
    request.log.error(error)
    return await reply.code(500).send({ message: 'Server error' })
  }
}
