import type { RouteHandler } from 'fastify'
import { eq, and, desc } from 'drizzle-orm'
import { db } from '@/db'
import { contactTable } from '@/db/schema'

export const list: RouteHandler = async (req, res): Promise<any> => {
  const { workspace, session } = req
  try {
    const contacts = await db
      .select()
      .from(contactTable)
      .where(and(
        eq(contactTable.workspaceId, workspace.id),
        eq(contactTable.sessionId, session.sessionId)
      )).orderBy(
        desc(contactTable.name)
      )

    return await res.send({ contacts }).status(200)
  } catch (e) {
    console.log(e, 'error fetchin contacts')
    return await res.send({ error: 'Error fetching contacts' }).status(500)
  }
}

export const find: RouteHandler = async (req, res): Promise<any> => {
  const { workspace, session } = req
  const { id } = req.body as { id: string }

  try {
    const contacts = await db
      .select()
      .from(contactTable)
      .where(and(
        eq(contactTable.id, id),
        eq(contactTable.workspaceId, workspace.id),
        eq(contactTable.sessionId, session.sessionId)
      ))

    const contact = contacts[0]

    const image = await session.session?.profilePictureUrl(contact.id, 'preview').catch(() => '') ?? ''

    return await res.send({ contacts: [{ ...contact, image }] }).status(200)
  } catch (e) {
    return await res.send({ error: 'Error fetching chats' }).status(500)
  }
}
