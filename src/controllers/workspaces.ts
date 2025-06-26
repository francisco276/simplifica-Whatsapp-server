import type { RouteHandler } from 'fastify'
import { WorkspaceManager } from '@/services/WorkspacesManager'

export const find: RouteHandler = async (req, res): Promise<any> => {
  try {
    const { workspaceId } = req.params as { workspaceId: string }

    const workspace = await WorkspaceManager.getWorkspace(workspaceId)

    if (workspace !== null && workspace !== undefined) return await res.send({ ok: true, data: workspace })

    throw new Error('Workspace not found')
  } catch (error) {
    return await res.send({ error: 'Workspace not found' }).status(404)
  }
}

export const add: RouteHandler = async (req, res) => {
  const { workspaceId, name, userId } = req.body as { workspaceId: string, name: string, userId: string }

  try {
    const workspace = await WorkspaceManager.getWorkspace(workspaceId)
    if (workspace !== null && workspace !== undefined) throw new Error('Workspace already exists')

    await WorkspaceManager.createWorkspace({ id: workspaceId, name, userId })

    return await res.send({ ok: true, message: 'Workspace created succesfully' }).status(201)
  } catch (error) {
    return await res.send({ error: 'Workspace already exists' }).status(400)
  }
}

export const del: RouteHandler = async (req, res) => {
  try {
    const { workspaceId } = req.params as { workspaceId: string }
    await WorkspaceManager.deleteWorkspace(workspaceId)
    return await res.send({ ok: true, message: 'Workspace deleted' }).status(200)
  } catch (error) {
    return await res.send({ error: 'Workspace not deleted' }).status(400)
  }
}
