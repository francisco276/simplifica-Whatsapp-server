import { type FastifyInstance } from 'fastify'
import * as OptionsController from '@/controllers/integrations/options'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.post('/templates', OptionsController.templates)
  fastify.post('/sessions', OptionsController.session)
  done()
}
