import type { RouteHandler } from 'fastify'
import { eq, and, desc } from 'drizzle-orm'
import { db } from '@/db'
import { chatTable } from '@/db/schema'
import { WorkspaceManager } from '@/services/WorkspacesManager'

export const list: RouteHandler = async (req, res): Promise<any> => {
  const { workspaceId, sessionId } = req.params as { workspaceId: string, sessionId: string }
  if (workspaceId === undefined || workspaceId === null) {
    return await res.send({ error: 'Workspace id  required' }).status(404)
  }

  if (sessionId === undefined || sessionId === null) {
    return await res.send({ error: 'Session id  required' }).status(404)
  }

  try {
    const chats = await db
      .select({
        pkId: chatTable.pkId,
        id: chatTable.id,
        name: chatTable.name,
        description: chatTable.description,
        lastMessageRecvTimestamp: chatTable.lastMessageRecvTimestamp
      })
      .from(chatTable)
      .where(and(
        eq(chatTable.workspaceId, workspaceId),
        eq(chatTable.sessionId, sessionId)
      )).orderBy(
        desc(chatTable.conversationTimestamp)
      )

    return await res.send({ chats }).status(200)
  } catch (e) {
    console.log(e)
    return await res.send({ error: 'Error fetching chats' }).status(500)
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
    const chats = await db
      .select({
        pkId: chatTable.pkId,
        id: chatTable.id,
        name: chatTable.name,
        description: chatTable.description,
        lastMessageRecvTimestamp: chatTable.lastMessageRecvTimestamp

      })
      .from(chatTable)
      .where(and(
        eq(chatTable.id, id),
        eq(chatTable.workspaceId, workspaceId),
        eq(chatTable.sessionId, sessionId)
      ))

    return await res.send({ chats }).status(200)
  } catch (e) {
    return await res.send({ error: 'Error fetching chats' }).status(500)
  }
}

export const del: RouteHandler = async (req, res): Promise<any> => {
  const { workspaceId, sessionId, id } = req.body as { workspaceId: string, sessionId: string, id: string }

  if (workspaceId === undefined || workspaceId === null) {
    return await res.send({ error: 'Workspace id  required' }).status(404)
  }

  if (sessionId === undefined || sessionId === null) {
    return await res.send({ error: 'Session id  required' }).status(404)
  }

  try {
    await db.delete(chatTable).where(
      and(
        eq(chatTable.id, id),
        eq(chatTable.workspaceId, workspaceId),
        eq(chatTable.sessionId, sessionId)
      )
    )
  } catch (error) {
    return await res.send({ error: 'Error deliting a chat' }).status(500)
  }
}

export const read: RouteHandler = async (req, res): Promise<any> => {
  const { workspace, session } = req
  const { id } = req.body as { id: string }

  try {
    const chats = await db
      .update(chatTable)
      .set({ unreadCount: 0 })
      .where(
        and(
          eq(chatTable.id, id),
          eq(chatTable.workspaceId, workspace.id),
          eq(chatTable.sessionId, session.sessionId)
        )
      ).returning()
    return await res.send({ chats }).status(200)
  } catch (error) {
    return await res.send({ error: 'Error deliting a chat' }).status(500)
  }
}
