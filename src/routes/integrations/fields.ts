import { type FastifyInstance } from 'fastify'
import { FieldsController } from '@/controllers/integrations/index'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.post('/contact', FieldsController.contact)
  fastify.post('/template', FieldsController.template)
  done()
}
