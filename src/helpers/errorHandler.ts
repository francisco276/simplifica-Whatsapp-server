import { errorCodes, FastifyReply } from 'fastify'
import { AppError, IntegrationError } from '@/errors/errors'
import { sendErrorResponse } from './responses'

export const handleError = (error: any, reply: FastifyReply, message?: string): FastifyReply => {
  if (error instanceof IntegrationError) {
    return reply.status(500).send({
      severityCode: 4000,
      notificationErrorTitle: 'An Error Occurred',
      notificationErrorDescription: 'We couldn\'t complete your request due to an internal issue. Try again in a moment or contact support',
      runtimeErrorDescription: error.message
    })
  }

  if (error instanceof AppError) {
    return sendErrorResponse(reply, error.message, error.statusCode, error.code)
  }

  if (error instanceof errorCodes.FST_ERR_VALIDATION) {
    return sendErrorResponse(reply, error.message, error.statusCode, error.code)
  }

  return sendErrorResponse(reply, message ?? 'An unexpected error occurred', 500, 'INTERNAL_SERVER_ERROR')
}
