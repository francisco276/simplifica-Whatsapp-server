import { type FastifyInstance } from 'fastify'
import { validate } from '@/plugins/monday-integrations-auth'
import { MondayAuthManager } from '@/controllers/integrations/'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.addHook('onRequest', validate)
  fastify.get('/authorization', MondayAuthManager.authorization)
  fastify.post('/oauth/callback', MondayAuthManager.callback)
  done()
}
