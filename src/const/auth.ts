import { FastifyJWTOptions } from '@fastify/jwt'

const options: FastifyJWTOptions = {
  secret: process.env.JWT_SECRET ?? 'SimpleTestToken'
}

export default options
