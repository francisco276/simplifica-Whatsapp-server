import type { RouteHandler } from 'fastify'
import { eq, and, desc } from 'drizzle-orm'
import { db } from '@/db'
import { contactTable } from '@/db/schema'

export const list: RouteHandler = async (req, res): Promise<any> => {
  const { workspaceId, sessionId } = req.params as { workspaceId: string, sessionId: string }
  if (workspaceId === undefined || workspaceId === null) {
    return await res.send({ error: 'Workspace id  required' }).status(404)
  }

  if (sessionId === undefined || sessionId === null) {
    return await res.send({ error: 'Session id  required' }).status(404)
  }

  try {
    const contacts = await db
      .select()
      .from(contactTable)
      .where(and(
        eq(contactTable.workspaceId, workspaceId),
        eq(contactTable.sessionId, sessionId)
      )).orderBy(
        desc(contactTable.name)
      )

    return await res.send({ contacts }).status(200)
  } catch (e) {
    console.log(e)
    return await res.send({ error: 'Error fetching contacts' }).status(500)
  }
}

export const find: RouteHandler = async (req, res): Promise<any> => {
  const { workspaceId, sessionId, id } = req.body as { workspaceId: string, sessionId: string, id: string }

  if (workspaceId === undefined || workspaceId === null) {
    return await res.send({ error: 'Workspace id  required' }).status(404)
  }

  if (sessionId === undefined || sessionId === null) {
    return await res.send({ error: 'Session id  required' }).status(404)
  }

  try {
    const contacts = await db
      .select()
      .from(contactTable)
      .where(and(
        eq(contactTable.id, id),
        eq(contactTable.workspaceId, workspaceId),
        eq(contactTable.sessionId, sessionId)
      ))
    return await res.send({ contacts }).status(200)
  } catch (e) {
    return await res.send({ error: 'Error fetching chats' }).status(500)
  }
}
