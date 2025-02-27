import type { RouteHandler } from 'fastify'
import { WorkspaceManager } from '@/services/WorkspacesManager'

export const find: RouteHandler = async (req, res): Promise<any> => {
  try {
    const { workspaceId, sessionId } = req.params as { workspaceId: string, sessionId: string }

    const workspace = await WorkspaceManager.getWorkspace(workspaceId)

    if (workspace === undefined || workspace === null) {
      return await res.send({ error: 'Workspace not found' }).status(404)
    }

    const session = workspace.getSession(sessionId)
    if (session === undefined || session === null) {
      throw new Error('Session not found')
    }

    if (session.session?.user === undefined) {
      throw new Error('Error on get profile')
    }

    const { id, name } = session.session.user
    console.log('session', session.session.user)
    const image = await session.session.profilePictureUrl(id, 'preview')

    return await res.send({ user: { name, image, ...session.session.user } })
  } catch (error) {
    return await res.send({ error: 'Error on get profile' }).status(404)
  }
}
