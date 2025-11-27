/* eslint-disable @typescript-eslint/no-floating-promises */
import { type FastifyInstance } from 'fastify'
import { validate } from '@/plugins/monday-integrations-auth'
import { MondayAuthManager } from '@/controllers/integrations/'

import FieldRoutes from '@/routes/integrations/fields'
import OptionRoutes from '@/routes/integrations/options'
import ActionRoutes from '@/routes/integrations/action'
import TriggerRoutes from '@/routes/integrations/triggers'

export default function defineRoutes (fastify: FastifyInstance, _: any, done: Function): void {
  fastify.get('/oauth/callback', MondayAuthManager.callback)

  fastify.register(async (protectedRoutes) => {
    protectedRoutes.addHook('onRequest', validate)

    protectedRoutes.get('/authorization', MondayAuthManager.authorization)
    protectedRoutes.register(TriggerRoutes)
    protectedRoutes.register(FieldRoutes, { prefix: '/fields' })
    protectedRoutes.register(OptionRoutes, { prefix: '/options' })
    protectedRoutes.register(ActionRoutes, { prefix: '/action' })
  })

  done()
}
