import { FastifyReply, FastifyRequest } from 'fastify'
import { FromSchema } from 'json-schema-to-ts'
import { handleError } from '@/helpers/errorHandler'
import { mondayTriggerService } from '@/services/model-service/monday-triggers'
import { sendSuccessResponse } from '@/helpers/responses'

const SubscribePayload = {
  type: 'object',
  properties: {
    payload: {
      type: 'object',
      required: ['webhookUrl', 'subscriptionId', 'recipeId', 'integrationId'],
      properties: {
        webhookUrl: {
          type: 'string',
          format: 'uri',
          description: 'The webhook URL to send events to',
          example: 'https://api-gw.monday.com/automations/apps-events/596148258'
        },
        subscriptionId: {
          type: 'integer',
          description: 'Unique identifier for this subscription',
          example: 596148258
        },
        previousSubscriptionId: {
          type: ['integer', 'null'],
          description: 'Previous subscription ID if updating',
          default: null,
          example: null
        },
        blockMetadata: {
          type: 'object',
          properties: {
            shouldCalculateDynamicMapping: {
              type: 'boolean',
              description: 'Whether to calculate dynamic field mapping',
              example: false
            }
          },
          additionalProperties: true
        },
        inboundFieldValues: {
          type: 'object',
          description: 'Inbound field values for the integration',
          additionalProperties: true,
          default: {}
        },
        credentialsValues: {
          type: 'object',
          description: 'Credential values for authentication',
          additionalProperties: true,
          default: {}
        },
        inputFields: {
          type: 'object',
          description: 'Input field configuration',
          additionalProperties: true,
          default: {}
        },
        recipeId: {
          type: 'integer',
          description: 'Recipe/automation ID',
          example: 30613118
        },
        integrationId: {
          type: 'integer',
          description: 'Integration identifier',
          example: 487119324
        }
      },
      additionalProperties: false
    }
  },
  required: ['payload']
} as const

export const subscribeForLead = async (request: FastifyRequest<{ Body: FromSchema<typeof SubscribePayload> }>, reply: FastifyReply): Promise<any> => {
  try {
    const { mondaySession } = request
    const { accountId, userId } = mondaySession
    const { payload } = request.body
    const { webhookUrl } = payload

    const trigger = await mondayTriggerService.create({
      userId,
      accountId,
      webhookUrl,
      eventType: 'new_contact'
    })

    return await reply.send({ webhookId: trigger.id }).status(200)
  } catch (error) {
    await handleError(error, reply)
  }
}

export const subscribeForMessage = async (request: FastifyRequest<{ Body: FromSchema<typeof SubscribePayload> }>, reply: FastifyReply): Promise<any> => {
  try {
    const { mondaySession } = request
    const { accountId, userId } = mondaySession
    const { payload } = request.body
    const { webhookUrl, inboundFieldValues } = payload

    const { session: { value: sessionId } } = inboundFieldValues as { session: { value: string } }

    const trigger = await mondayTriggerService.create({
      userId,
      accountId,
      sessionId,
      webhookUrl,
      eventType: 'new_message'
    })

    return await reply.send({ webhookId: trigger.id }).status(200)
  } catch (error) {
    await handleError(error, reply)
  }
}

const UnsubscribePayload = {
  type: 'object',
  properties: {
    payload: {
      type: 'object',
      properties: {
        webhookId: { type: 'string' }
      },
      required: ['webhookId'],
      additionalProperties: true
    }
  },
  required: ['payload']
} as const

export const unsubscribe = async (request: FastifyRequest<{ Body: FromSchema<typeof UnsubscribePayload> }>, reply: FastifyReply): Promise<void> => {
  try {
    const { payload } = request.body
    const { webhookId: id } = payload

    await mondayTriggerService.deleteById(id)
    await sendSuccessResponse(reply, { ok: true })
  } catch (error) {
    await handleError(error, reply)
  }
}
