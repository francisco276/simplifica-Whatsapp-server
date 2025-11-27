import { db } from '@/db'
import { templatesTable } from '@/db/templates'
import { AuthorizationError, IntegrationError, MessageError } from '@/errors/errors'
import { handleError } from '@/helpers/errorHandler'
import { sendSuccessResponse } from '@/helpers/responses'
import { getAuthorizationUser } from '@/services/authorizations'
import { WorkspaceManager } from '@/services/WorkspacesManager'
import { getRoleInformation } from '@/utils/authorization'
import { eq } from 'drizzle-orm'
import { FastifyReply, FastifyRequest } from 'fastify'

export const sendMessage = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    const { mondaySession } = request
    const { accountId: workspaceId, userId } = mondaySession
    const { payload } = request.body

    const { inboundFieldValues } = payload

    const { chatId, template, sessionId } = inboundFieldValues

    const user = await getAuthorizationUser({ workspaceId, userId })
    const roleInformation = getRoleInformation(user)

    if (!roleInformation.sendMessage) {
      throw new AuthorizationError('User is not authorized to send a message')
    }

    const [templateInDb] = await db
      .select()
      .from(templatesTable)
      .where(eq(templatesTable.id, template.value))
      .limit(1)

    if (templateInDb === undefined) {
      throw new Error('Template not found')
    }

    const workspace = await WorkspaceManager.getWorkspace(workspaceId)
    const session = workspace.getSession(sessionId)
    await session.ensureConnected(userId)

    const validJid = await session.validJid(chatId)
    if (validJid === null) {
      throw new IntegrationError('The provided identifier is not a valid for WhatsApp')
    }

    if (templateInDb.message === null || templateInDb.message.trim() === '') {
      throw new MessageError('The selected template has no message to send')
    }
    // TODO: Read message
    // TODO: Add typing indicator
    await session.session?.sendMessage(validJid, { text: templateInDb.message ?? '' })
    /// TODO: Remove typing indicator

    // await sendSuccessResponse(reply, { success: true, results: [result] })
    await sendSuccessResponse(reply)
  } catch (err) {
    await handleError(err, reply, 'An error occurred during send a message')
  }
}
