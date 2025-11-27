import jwt from 'jsonwebtoken'
import { FastifyReply, FastifyRequest } from 'fastify'
import { FromSchema } from 'json-schema-to-ts'
import { AppError, IntegrationError } from '@/errors/errors'
import { handleError } from '@/helpers/errorHandler'
import env from '@/const/env'

const HeaderSchema = {
  type: 'object',
  properties: {
    authorization: {
      type: 'string',
      minLength: 1
    }
  }
} as const

const QuerySchema = {
  type: 'object',
  properties: {
    token: {
      type: 'string',
      minLength: 1
    }
  }
} as const

export const validate = async (request: FastifyRequest<{ Headers: FromSchema<typeof HeaderSchema>, Querystring: FromSchema<typeof QuerySchema> }>, reply: FastifyReply): Promise<any> => {
  try {
    let authorization: string = ''

    if (request.headers.authorization !== undefined) {
      authorization = request.headers.authorization
    }

    if (request.query.token !== undefined && (request.headers.authorization === undefined)) {
      authorization = request.query.token
    }

    if (authorization === undefined || authorization === '') {
      throw new IntegrationError('Not authenticated, no credentials in request')
    }

    const signingSecret = env.MONDAY_SIGNING_SECRET

    if (signingSecret === undefined) {
      throw new IntegrationError('Internal server configuration error')
    }

    const { accountId, userId, backToUrl, shortLivedToken } = jwt.verify(
      authorization,
      signingSecret
    ) as { accountId: string, userId: string, backToUrl: string, shortLivedToken: string }

    request.mondaySession = {
      accountId: accountId.toString(), userId: userId.toString(), backToUrl, shortLivedToken
    }
  } catch (error) {
    if (error instanceof AppError) {
      await handleError(error, reply)
    }
  }
}

declare module 'fastify' {
  interface FastifyRequest {
    mondaySession: {
      accountId: string
      userId: string
      backToUrl: string
      shortLivedToken: string
    }
  }
}
