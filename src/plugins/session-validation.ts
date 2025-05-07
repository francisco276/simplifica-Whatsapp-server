import { FastifyReply, FastifyRequest } from 'fastify'
import { WorkspaceManager } from '@/services/WorkspacesManager'
import { Workspace } from '@/services/Workspace'
import WhatsAppService from '@/services/whatsapp/service'

interface SessionValidationParams {
  workspaceId: string
  sessionId: string
}

export const sessionValidationPlugin = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  // Only run validation if the route has both workspaceId and sessionId
  const params = request.params as Partial<SessionValidationParams>

  if (params.workspaceId === undefined || params.sessionId === undefined) {
    return await reply.status(400).send({ error: 'Missing required parameters' })
  }

  try {
    const workspace = await WorkspaceManager.getWorkspace(params.workspaceId)
    if (workspace === undefined) {
      return await reply.status(404).send({ error: 'Workspace not found' })
    }

    const session = workspace.getSession(params.sessionId)
    if (session === undefined) {
      return await reply.status(404).send({ error: 'Session not found' })
    }

    request.workspace = workspace
    request.session = session
  } catch (error) {
    request.log.error(error)
    return await reply.status(500).send({
      error: 'Failed to validate session',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

// Extend FastifyRequest to include the session and workspace
declare module 'fastify' {
  interface FastifyRequest {
    workspace: Workspace
    session: WhatsAppService
  }
}
