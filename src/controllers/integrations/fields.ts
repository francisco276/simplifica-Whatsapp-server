import { handleError } from '@/helpers/errorHandler'
import { FastifyReply, FastifyRequest } from 'fastify'

export const contact = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    return await reply.send([
      { id: 'name', title: 'Nombre', outboundType: 'text', inboundTypes: ['text'] },
      { id: 'phone', title: 'Telefono', outboundType: 'text', inboundTypes: ['text'] }
    ])
  } catch (error) {
    await handleError(error, reply)
  }
}

export const template = async (request: FastifyRequest, reply: FastifyReply): Promise<any> => {
  try {
    return await reply.send([
      { id: 'name', title: 'Nombre', outboundType: 'text', inboundTypes: ['text'] },
      { id: 'phone', title: 'Telefono', outboundType: 'text', inboundTypes: ['text'] },
      { id: 'description', title: 'Descripción', outboundType: 'text', inboundTypes: ['text'] }
    ])
  } catch (error) {
    await handleError(error, reply)
  }
}
