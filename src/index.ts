import './config'
import app from './app'
import env from './const/env'
import { WorkspaceManager } from '@/services/WorkspacesManager'

const start = async (): Promise<void> => {
  try {
    const manager = new WorkspaceManager()

    await app.listen({ port: env.PORT })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start().catch((err) => {
  console.error(err)
  process.exit(1)
})
