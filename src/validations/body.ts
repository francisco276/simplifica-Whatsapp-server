import { FastifyRequest } from 'fastify'
import { MissingParameters } from '@/errors/errors'

export const validateWorkspaceBody = (request: FastifyRequest): { workspaceId: string, name: string, userId: string } => {
  const { workspaceId, name, userId } = request.body as { workspaceId: string, name: string, userId: string }

  if (typeof workspaceId !== 'string' || workspaceId.trim().length === 0) {
    throw new MissingParameters('Workspace id is required.')
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new MissingParameters('Workspace name is required.')
  }

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new MissingParameters('User id is required.')
  }
  return { workspaceId, name, userId }
}
