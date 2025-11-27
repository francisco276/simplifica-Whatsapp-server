import { type FastifyInstance } from 'fastify'
import * as ActionController from '@/controllers/integrations/action'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.post('/sendMessage', ActionController.sendMessage)
  done()
}
