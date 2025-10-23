import jwt from 'jsonwebtoken'
import env from '@/const/env'
import { FastifyReply, FastifyRequest } from 'fastify'
import { FromSchema } from 'json-schema-to-ts'
import { MondayAuthManager } from '@/services/monday/auth-service'
import { handleError } from '@/helpers/errorHandler'
import { mondayTokenService } from '@/services/monday-token'

const mondayAuthManager = new MondayAuthManager()

export const authorization = async (req: FastifyRequest<{ Querystring: { token: string } }>, res: FastifyReply): Promise<void> => {
  const { backToUrl, accountId, userId } = req.mondaySession
  const { token } = req.query
  try {
    const tokenExist = await mondayTokenService.exists(userId, accountId)

    console.log('Token exist:', tokenExist)
    if (tokenExist) {
      return await res.redirect(backToUrl)
    }

    const authorizationUrl = mondayAuthManager.getAuthorizationUrl(token)
    return await res.redirect(authorizationUrl)
  } catch (error) {
    await handleError(error, res)
  }
}

export const CallbackSchema = {
  type: 'object',
  properties: {
    code: {
      type: 'string',
      minLength: 1
    },
    state: {
      type: 'string',
      minLength: 1
    }
  },
  required: ['code', 'state']
} as const

export const callback = async (req: FastifyRequest<{ Querystring: FromSchema<typeof CallbackSchema> }>, res: FastifyReply): Promise<void> => {
  const { code, state } = req.query
  const { userId, backToUrl, accountId } = jwt.verify(state, env.MONDAY_SIGNING_SECRET) as { userId: string, backToUrl: string, accountId: string }

  try {
    const mondayToken = await mondayAuthManager.getToken(code)
    await mondayTokenService.upsert({
      userId,
      accessToken: mondayToken,
      accountId
    })

    return await res.redirect(backToUrl)
  } catch (err) {
    await handleError(err, res)
  }
}
