/* eslint-disable @typescript-eslint/no-misused-promises */
import type { BaileysEventEmitter } from '@whiskeysockets/baileys'
import type { BaileysEventHandler } from '@/types/baileys'
import { eq, and } from 'drizzle-orm'
import { db } from '@/db/'
import { sessionTable } from '@/db/schema'
import { emitEvent } from '@/utils/event-emitter'

export default function sessionSyncHandler (sessionId: string, workspaceId: string, event: BaileysEventEmitter): { listen: () => void, unlisten: () => void } {
  let listening = false
  let syncTimeout: NodeJS.Timeout | null = null
  const clientId = `${workspaceId}-${sessionId}`

  // Function to handle when sync events don't arrive
  const startSyncTimeout = (): void => {
    if (syncTimeout !== null) {
      clearTimeout(syncTimeout)
    }

    syncTimeout = setTimeout(async () => {
      try {
        await db
          .update(sessionTable)
          .set({
            isSynced: false
          })
          .where(
            and(
              eq(sessionTable.sessionId, sessionId),
              eq(sessionTable.workspaceId, workspaceId)
            )
          )

        // Emit sync timeout event to frontend
        emitEvent('messaging-history.set', clientId, {
          isSynced: false,
          syncType: 'timeout',
          isLatest: false
        })
      } catch (e) {
        console.log('Error on sync timeout update')
        if (e instanceof Error) {
          emitEvent('messaging-history.set', clientId, undefined, 'error', `An error occurred during sync timeout: ${e.message}`)
        }
      }
    }, 30000) // 30 seconds timeout
  }

  const messagingHistorySet: BaileysEventHandler<'messaging-history.set'> = async ({ syncType, isLatest }) => {
    try {
      // Clear any existing timeout since we received an event
      if (syncTimeout !== null) {
        clearTimeout(syncTimeout)
        syncTimeout = null
      }

      // Update session to indicate sync is in progress (user needs to wait)
      await db
        .update(sessionTable)
        .set({
          isSynced: true
        })
        .where(
          and(
            eq(sessionTable.sessionId, sessionId),
            eq(sessionTable.workspaceId, workspaceId)
          )
        )

      // Emit sync start event to frontend
      emitEvent('messaging-history.set', clientId, {
        isSynced: true,
        syncType,
        isLatest
      })

      // If this is the latest sync batch, mark as not synced (user doesn't need to wait)
      if (isLatest === true) {
        await db
          .update(sessionTable)
          .set({
            isSynced: false
          })
          .where(
            and(
              eq(sessionTable.sessionId, sessionId),
              eq(sessionTable.workspaceId, workspaceId)
            )
          )

        // Emit sync complete event to frontend
        emitEvent('messaging-history.set', clientId, {
          isSynced: false,
          syncType,
          isLatest: true
        })
      }
    } catch (e) {
      console.log('Error on session sync handler')
      if (e instanceof Error) {
        emitEvent('messaging-history.set', clientId, undefined, 'error', `An error occurred during session sync: ${e.message}`)
      }

      try {
        await db
          .update(sessionTable)
          .set({
            isSynced: false
          })
          .where(
            and(
              eq(sessionTable.sessionId, sessionId),
              eq(sessionTable.workspaceId, workspaceId)
            )
          )
      } catch (updateError) {
        console.log('Error updating session sync status after error')
      }
    }
  }

  const listen = (): void => {
    if (listening) return

    event.on('messaging-history.set', messagingHistorySet)
    listening = true

    startSyncTimeout()
  }

  const unlisten = (): void => {
    if (!listening) return

    event.off('messaging-history.set', messagingHistorySet)
    listening = false

    if (syncTimeout !== null) {
      clearTimeout(syncTimeout)
      syncTimeout = null
    }
  }

  return { listen, unlisten }
}
