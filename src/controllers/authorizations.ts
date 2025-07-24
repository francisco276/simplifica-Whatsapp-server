import type { FastifyRequest, FastifyReply } from 'fastify'
import { db } from '@/db'
import { authorizationTable } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { sendSuccessResponse } from '@/helpers/responses'
import { handleError } from '@/helpers/errorHandler'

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

    await sendSuccessResponse(reply, { authorizations })
  } catch (error) {
    await handleError(error, reply, 'Failed to retrieve authorizations')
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

    await sendSuccessResponse(reply, { authorizations })
  } catch (error) {
    await handleError(error, reply, 'Failed to retrieve authorizations')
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

      await sendSuccessResponse(reply, null, 'Authorization was deleted successfully')
    }

    const authorizations = await db
      .insert(authorizationTable)
      .values({
        userId,
        workspaceId
      }).returning()

    await sendSuccessResponse(reply, { authorizations })
  } catch (error) {
    request.log.error(error)
    await handleError(error, reply, 'Failed to update an authorization')
  }
}
