import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { authorizationTable, workspacesTable } from '@/db/schema'
import { Workspace } from '@/services/Workspace'
import { NotFoundError } from '@/errors/errors'

export class WorkspaceManager {
  private static instance: WorkspaceManager | null = null
  private static readonly workspaces: Map<string, Workspace> = new Map<string, Workspace>()
  private static initPromise: Promise<void> | null = null

  private constructor () {
  }

  public static getInstance (): WorkspaceManager {
    if (WorkspaceManager.instance === null) {
      WorkspaceManager.instance = new WorkspaceManager()
      WorkspaceManager.initPromise = WorkspaceManager.instance.init()
    }
    return WorkspaceManager.instance
  }

  private async init (): Promise<void> {
    try {
      const workspaces = await db.select().from(workspacesTable)
      for (const workspace of workspaces) {
        WorkspaceManager.workspaces.set(workspace.id, new Workspace(workspace))
      }
    } catch (error) {
      console.error('Failed to initialize WorkspaceManager:', error)
      throw error
    }
  }

  private static async ensureInitialized (): Promise<void> {
    if (WorkspaceManager.initPromise !== null) {
      await WorkspaceManager.initPromise
    }
  }

  public static async createWorkspace ({
    id,
    name,
    userId
  }: {
    id: string
    name: string
    userId: string
  }): Promise<Workspace> {
    await WorkspaceManager.ensureInitialized()

    const [workspaceDb] = await db
      .insert(workspacesTable)
      .values({ id, name })
      .returning()

    await db
      .insert(authorizationTable)
      .values({ userId, workspaceId: id, role: 'admin' })

    const workspace = new Workspace(workspaceDb)
    WorkspaceManager.workspaces.set(id, workspace)

    return workspace
  }

  public static async getWorkspace (id: string): Promise<Workspace> {
    await WorkspaceManager.ensureInitialized()

    const workspaceStore = WorkspaceManager.workspaces.get(id)
    if (workspaceStore !== undefined) {
      return workspaceStore
    }

    const [workspaceDb] = await db
      .select()
      .from(workspacesTable)
      .where(eq(workspacesTable.id, id))

    if (workspaceDb === undefined) {
      throw new NotFoundError('Workspace not found')
    }

    const workspace = new Workspace(workspaceDb)
    WorkspaceManager.workspaces.set(id, workspace)

    return workspace
  }

  public static async deleteWorkspace (id: string): Promise<boolean> {
    await WorkspaceManager.ensureInitialized()

    const exists = WorkspaceManager.workspaces.has(id)

    if (exists) {
      WorkspaceManager.workspaces.delete(id)
      await db.delete(workspacesTable).where(eq(workspacesTable.id, id))
      return true
    }

    return false
  }

  public static async exists (id: string): Promise<boolean> {
    await WorkspaceManager.ensureInitialized()
    return WorkspaceManager.workspaces.has(id)
  }

  public static async getAllWorkspaces (): Promise<Workspace[]> {
    await WorkspaceManager.ensureInitialized()
    return Array.from(WorkspaceManager.workspaces.values())
  }
}
