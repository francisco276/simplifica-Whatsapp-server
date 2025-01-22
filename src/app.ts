import Fastify from 'fastify'

const app = Fastify({
  logger: true
})

app.get('/', async function handler (request, reply) {
  return { hello: 'world' }
})

export default app
