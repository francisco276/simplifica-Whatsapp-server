import { type FastifyInstance } from 'fastify'
import { chats } from '@/controllers'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.get('/:workspaceId/:sessionId', chats.list)
  done()
}
