import Fastify from 'fastify'

const app = Fastify({
  logger: true
})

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
