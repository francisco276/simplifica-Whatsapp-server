import { type FastifyInstance } from 'fastify'
import WorksapcesRouter from './workspaces'
import SessionsRouter from './sessions'

export default function defineRoutes(fastify: FastifyInstance, _: any, done: Function): void {
  fastify.register(WorksapcesRouter, { prefix: '/workspaces' })
  fastify.register(SessionsRouter, { prefix: '/sessions' })
  done()
}
