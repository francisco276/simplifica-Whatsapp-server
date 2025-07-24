import { eq } from 'drizzle-orm'
import WhatsAppService from './whatsapp/service'
import { db } from '@/db'
import { sessionTable } from '@/db/schema'
import { NotFoundError } from '@/errors/errors'

export class Workspace {
  public id: string
  public name: string
  private static readonly sessions: Map<string, WhatsAppService> = new Map()

  constructor ({ id, name }: { id: string, name: string }) {
    this.id = id
    this.name = name
    this.getSessions().catch(() => console.log('error on get sessions'))
  }

  async getSessions (): Promise<void> {
    const storedSession = await db
      .selectDistinctOn([sessionTable.sessionId])
      .from(sessionTable)
      .where(eq(sessionTable.workspaceId, this.id))

    for (const { sessionId, isSynced } of storedSession) {
      try {
        await this.addSession({ sessionId, isSynced })
      } catch (error) {
        if (this.sessionExists(sessionId)) {
          await this.deleteSession(sessionId)
        }
      }
    }
  }

  async addSession ({ sessionId, insert = false, isSynced }: { sessionId: string, insert?: boolean, isSynced: boolean }): Promise<string> {
    const session = new WhatsAppService({ sessionId, workspaceId: this.id, isSynced })

    try {
      const qr = await session.addSession(insert, () => {
        Workspace.sessions.set(sessionId, session)
      })

      return qr
    } catch (error) {
      Workspace.sessions.delete(sessionId)
      throw new Error('Session not created try again')
    }
  }

  async listSessions (): Promise<Array<{ id: string, isSynced: boolean, status: string | undefined }>> {
    const storedSession = await db
      .selectDistinctOn([sessionTable.sessionId])
      .from(sessionTable)
      .where(eq(sessionTable.workspaceId, this.id))

    storedSession.forEach(session => {
      if (this.sessionExists(session.sessionId)) {
        this.getSession(session.sessionId)?.updateSyncStatus(session.isSynced)
      }
    })

    return Array.from(Workspace.sessions.entries()).map(([id, session]) => ({
      id,
      isSynced: session.isSynced,
      status: session.session?.waStatus
    }))
  }

  getSession (sessionId: string): WhatsAppService {
    const session = Workspace.sessions.get(sessionId)

    if (session === undefined) {
      throw new NotFoundError('Session not found')
    }

    return session
  }

  async deleteSession (sessionId: string): Promise<void> {
    const session = Workspace.sessions.get(sessionId)
    if (session === undefined) {
      throw new NotFoundError('Session not found')
    }

    if (session.connectionState.connection === 'open') {
      await session.destroy()
    }
    Workspace.sessions.delete(sessionId)
  }

  sessionExists (sessionId: string): boolean {
    return Workspace.sessions.has(sessionId)
  }

  deleteAllSession (): void {
    for (const session of Workspace.sessions) {
      const [sessionId] = session
      this.deleteSession(sessionId).then(() => console.log('sessions deleted')).catch(() => console.log('error on delete'))
    }
  }
}
