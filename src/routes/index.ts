import { type FastifyInstance } from 'fastify'
import WorksapcesRouter from './workspaces'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.register(WorksapcesRouter, { prefix: '/workspaces' })
  done()
}
