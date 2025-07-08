import type { RouteHandler } from 'fastify'
import { WorkspaceManager } from '@/services/WorkspacesManager'

export const list: RouteHandler = async (req, res): Promise<any> => {
  const { workspaceId } = req.params as { workspaceId: string }
  const workspace = await WorkspaceManager.getWorkspace(workspaceId)

  if (workspace === undefined || workspace === null) {
    return await res.send({ error: 'Workspace not found' }).status(404)
  }

  const sessions = await workspace.listSessions()

  return await res.send({ sessions }).status(200)
}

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

    return await res.send({ session: { id: sessionId } })
  } catch (error) {
    return await res.send({ error: 'Session not found' }).status(404)
  }
}

export const add: RouteHandler = async (req, res) => {
  const { workspaceId, sessionId } = req.body as { workspaceId: string, sessionId: string }

  const workspace = await WorkspaceManager.getWorkspace(workspaceId)

  if (workspace === undefined || workspace === null) {
    return await res.send({ error: 'Workspace not found' }).status(404)
  }

  if (workspace.sessionExists(sessionId)) {
    return await res.send({ error: 'Session already exists' }).status(400)
  }

  const qr = await workspace.addSession({ sessionId, insert: true, isSynced: true })
  try {
    return await res.send({ ok: true, message: 'Session created succesfully', qr }).status(201)
  } catch (error) {
    return await res.send({ error: 'Session already exists' }).status(400)
  }
}

export const del: RouteHandler = async (req, res) => {
  try {
    const { workspaceId, sessionId } = req.body as { workspaceId: string, sessionId: string }

    const workspace = await WorkspaceManager.getWorkspace(workspaceId)

    if (workspace === undefined || workspace === null) {
      return await res.send({ error: 'Workspace not found' }).status(404)
    }

    await workspace.deleteSession(sessionId)

    return await res.send({ ok: true, message: 'Session deleted' }).status(200)
  } catch (error) {
    return await res.send({ error: 'Session not deleted' }).status(400)
  }
}
