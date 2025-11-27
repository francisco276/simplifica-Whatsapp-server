import { FastifyReply, FastifyRequest } from 'fastify'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { templatesTable } from '@/db/templates'
import { handleError } from '@/helpers/errorHandler'
import { WorkspaceManager } from '@/services/WorkspacesManager'
import { jidToFormatedPhone } from '@/utils/whatsapp'

export const templates = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    const { mondaySession } = request
    const { accountId } = mondaySession

    const templates = await db
      .select()
      .from(templatesTable)
      .where(
        eq(templatesTable.workspaceId, accountId)
      )

    const options = templates.map(template => ({
      title: template.name,
      value: `${template.id}`
    }))

    return await reply.send(options).status(200)
  } catch (error) {
    await handleError(error, reply)
  }
}

export const session = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    const { mondaySession } = request
    const { accountId, userId } = mondaySession

    const workspace = await WorkspaceManager.getWorkspace(accountId)
    const sessions = await workspace.listSessions({ userId })

    const options = sessions.map(session => {
      const sessionObj = workspace.getSession(session.id)
      const { name, notify } = sessionObj.session?.user ?? {}

      return {
        title: name ?? notify ?? jidToFormatedPhone(session.id),
        value: session.id
      }
    })

    return await reply.send(options).status(200)
  } catch (error) {
    await handleError(error, reply)
  }
}
