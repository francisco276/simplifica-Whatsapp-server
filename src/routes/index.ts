import { type FastifyInstance } from 'fastify'
import WorksapcesRouter from './workspaces'
import SessionsRouter from './sessions'
import ProfileRouter from './profile'
import ChatsRouter from './chats'
import ContactRouter from './contacts'

export default function defineRoutes(fastify: FastifyInstance, _: any, done: Function): void {
  fastify.register(WorksapcesRouter, { prefix: '/workspaces' })
  fastify.register(SessionsRouter, { prefix: '/sessions' })
  fastify.register(ProfileRouter, { prefix: '/profile' })
  fastify.register(ChatsRouter, { prefix: '/chats' })
  fastify.register(ContactRouter, { prefix: '/contacts' })
  done()
}
