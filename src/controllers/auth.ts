import { handleError } from '@/helpers/errorHandler'
import { sendSuccessResponse } from '@/helpers/responses'
import { type FastifyRequest, type FastifyReply } from 'fastify'

interface AuthenticationBody {
  accountId: string
  userId: string
}

export const get = async (request: FastifyRequest<{ Body: AuthenticationBody }>, reply: FastifyReply): Promise<any> => {
  try {
    const { body } = request
    console.log('before validate', body)
    const token = request.server.jwt.sign(body)

    await sendSuccessResponse(reply, { token })
  } catch (error) {
    await handleError(error, reply)
  }
}

export const validate = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    await request.jwtVerify()
  } catch (error) {
    console.log(error)
    await handleError(error, reply)
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AuthenticationBody
    user: AuthenticationBody
  }
}
