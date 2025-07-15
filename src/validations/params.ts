import { FastifyRequest } from 'fastify'
import { MissingParameters } from '@/errors/errors'

export const validateWorkspaceParam = (request: FastifyRequest): string => {
  const { params } = request as { params: { workspaceId: string } }
  if (typeof params.workspaceId !== 'string' || params.workspaceId.trim().length === 0) {
    throw new MissingParameters('Workspace id parameter is missing.')
  }

  return params.workspaceId
}
