import type { FastifyRequest, FastifyReply } from 'fastify'
import { db } from '@/db'
import { authorizationTable } from '@/db/schema'
import { and, eq } from 'drizzle-orm'

interface GetAuthorizationBody {
  workspaceId: string
}

interface FindAuthorizationBody extends GetAuthorizationBody {
  userId: string
}

interface UpdateAutorizationBody {
  workspaceId: string
  userId: string
  deleted?: boolean
}

export const get = async (request: FastifyRequest<{ Body: GetAuthorizationBody }>, reply: FastifyReply): Promise<any> => {
  try {
    const { workspaceId } = request.body
    const authorizations = await db
      .select()
      .from(authorizationTable)
      .where(and(
        eq(authorizationTable.workspaceId, workspaceId)
      ))

    return await reply.send({ authorizations })
  } catch (error) {
    request.log.error(error)
    return await reply.code(500).send({ message: 'Failed to retrieve authorizations' })
  }
}

export const find = async (request: FastifyRequest<{ Body: FindAuthorizationBody }>, reply: FastifyReply): Promise<any> => {
  try {
    const { workspaceId, userId } = request.body
    const authorizations = await db
      .select()
      .from(authorizationTable)
      .where(and(
        eq(authorizationTable.workspaceId, workspaceId),
        eq(authorizationTable.userId, userId)
      ))

    return await reply.send({ authorizations })
  } catch (error) {
    request.log.error(error)
    return await reply.code(500).send({ message: 'Failed to retrieve authorizations' })
  }
}

export const update = async (request: FastifyRequest<{ Body: UpdateAutorizationBody }>, reply: FastifyReply): Promise<any> => {
  const { userId, workspaceId, deleted = false } = request.body

  try {
    if (deleted) {
      await db
        .delete(authorizationTable)
        .where(and(
          eq(authorizationTable.workspaceId, workspaceId)
        ))
      return await reply.code(200).send({ message: 'Authorization deleted' })
    }

    const authorizations = await db
      .insert(authorizationTable)
      .values({
        userId,
        workspaceId
      }).returning()

    return await reply.code(200).send({ authorizations })
  } catch (error) {
    request.log.error(error)
    return await reply.code(500).send({ message: 'Server error' })
  }
}
