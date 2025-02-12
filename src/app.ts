import Fastify from 'fastify'
import cors from '@fastify/cors'
import Routes from '@/routes'

const app = Fastify({
  logger: true
})

app.register(cors, {})

app.register(Routes, { prefix: 'api/v1' })

app.get('/', async function handler (request, reply) {
  return { hello: 'world' }
})

app.setNotFoundHandler((req, resp) => resp
  .status(404)
  .send({
    ok: false,
    message: 'Not Found'
  })
)

export default app
