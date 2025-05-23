import { eq } from 'drizzle-orm'
import WhatsAppService from './whatsapp/service'
import { db } from '@/db'
import { sessionTable } from '@/db/schema'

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
      .selectDistinct({ sessionId: sessionTable.sessionId })
      .from(sessionTable)
      .where(eq(sessionTable.workspaceId, this.id))

    for (const { sessionId } of storedSession) {
      try {
        await this.addSession({ sessionId })
      } catch (error) {
        await this.deleteSession(sessionId)
      }
    }
  }

  async addSession ({ sessionId, insert = false }: { sessionId: string, insert?: boolean }): Promise<string> {
    const session = new WhatsAppService({ sessionId, workspaceId: this.id })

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

  listSessions (): Array<{ id: string }> {
    return Array.from(Workspace.sessions.entries()).map(([id, session]) => ({
      id,
      status: session.session?.waStatus
    }))
  }

  getSession (sessionId: string): WhatsAppService | undefined {
    return Workspace.sessions.get(sessionId)
  }

  async deleteSession (sessionId: string): Promise<void> {
    const session = Workspace.sessions.get(sessionId)
    if (session?.connectionState.connection === 'open') {
      await session?.destroy()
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
