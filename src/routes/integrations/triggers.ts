import { type FastifyInstance } from 'fastify'
import * as TriggersController from '@/controllers/integrations/triggers'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.post('/subscribe/', TriggersController.subscribeForLead)
  fastify.post('/subscribe/session', TriggersController.subscribeForMessage)
  fastify.post('/unsubscribe', TriggersController.unsubscribe)
  done()
}
