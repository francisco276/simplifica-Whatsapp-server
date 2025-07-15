import { FastifyReply } from 'fastify'
import { AppError } from '@/errors/errors'
import { sendErrorResponse } from './responses'

export const handleError = (error: any, reply: FastifyReply) => {
  if (error instanceof AppError) {
    return sendErrorResponse(reply, error.message, error.statusCode, error.code)
  }

  return sendErrorResponse(reply, 'An unexpected error occurred', 500, 'INTERNAL_SERVER_ERROR')
}
