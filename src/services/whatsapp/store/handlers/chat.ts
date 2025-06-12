/* eslint-disable @typescript-eslint/no-misused-promises */
import type { BaileysEventEmitter } from '@whiskeysockets/baileys'
import type { BaileysEventHandler } from '@/types/baileys'
import { inArray, eq, and, sql } from 'drizzle-orm'
import { db } from '@/db/'
import { chatTable, messagesTable } from '@/db/schema'
import { transformDrizzle } from '@/utils/drizzle'
import { MakeTransformedDrizzle } from '@/types/drizzle'
import { emitEvent } from '@/utils/event-emitter'

export default function chatHandler (sessionId: string, workspaceId: string, event: BaileysEventEmitter): { listen: () => void, unlisten: () => void } {
  let listening = false
  const clientId = `${workspaceId}-${sessionId}`

  const set: BaileysEventHandler<'messaging-history.set'> = async ({ chats, isLatest, contacts }) => {
    try {
      await db.transaction(async (tx) => {
        if (isLatest === true) await tx.delete(chatTable).where(eq(chatTable.sessionId, sessionId))

        const existingChats = await tx
          .select({
            id: chatTable.id
          })
          .from(chatTable)
          .where(and(
            inArray(chatTable.id, chats.map((c) => c.id)),
            eq(chatTable.sessionId, sessionId),
            eq(chatTable.workspaceId, workspaceId)
          ))

        const existingIds = existingChats.map(c => c.id)

        const processedChats = chats
          .filter(c => !existingIds.includes(c.id))
          .map(c => ({
            ...transformDrizzle(c),
            workspaceId,
            sessionId
          })).map(c => ({
            ...c,
            conversationTimestamp: typeof c.conversationTimestamp === 'object' ? undefined : c.conversationTimestamp,
            createdAt: typeof c.createdAt === 'object' ? undefined : c.createdAt,
            ephemeralExpiration: typeof c.ephemeralExpiration === 'object' ? undefined : c.ephemeralExpiration,
            ephemeralSettingTimestamp: typeof c.ephemeralSettingTimestamp === 'object' ? undefined : c.ephemeralSettingTimestamp,
            lastMsgTimestamp: typeof c.lastMsgTimestamp === 'object' ? undefined : c.lastMsgTimestamp,
            muteEndTime: typeof c.muteEndTime === 'object' ? undefined : c.muteEndTime,
            tcTokenSenderTimestamp: typeof c.tcTokenSenderTimestamp === 'object' ? undefined : c.tcTokenSenderTimestamp,
            tcTokenTimestamp: typeof c.tcTokenTimestamp === 'object' ? undefined : c.tcTokenTimestamp
          }))

        if (processedChats.length === 0) return

        await tx.insert(chatTable).values(processedChats)
        emitEvent('chats.set', clientId, { chats: processedChats })
      })
    } catch (e) {
      console.log('Error on save chat')
      if (e instanceof Error) {
        emitEvent('chats.set', clientId, undefined, 'error', `An error occured during chats set: ${e.message}`)
      }
    }
  }

  const upsert: BaileysEventHandler<'chats.upsert'> = async (chats) => {
    try {
      const chatsTransformed = chats.map(c => transformDrizzle(c))
        .map(c => ({
          ...c,
          conversationTimestamp: typeof c.conversationTimestamp === 'object' ? undefined : c.conversationTimestamp,
          createdAt: typeof c.createdAt === 'object' ? undefined : c.createdAt,
          ephemeralExpiration: typeof c.ephemeralExpiration === 'object' ? undefined : c.ephemeralExpiration,
          ephemeralSettingTimestamp: typeof c.ephemeralSettingTimestamp === 'object' ? undefined : c.ephemeralSettingTimestamp,
          lastMsgTimestamp: typeof c.lastMsgTimestamp === 'object' ? undefined : c.lastMsgTimestamp,
          muteEndTime: typeof c.muteEndTime === 'object' ? undefined : c.muteEndTime,
          tcTokenSenderTimestamp: typeof c.tcTokenSenderTimestamp === 'object' ? undefined : c.tcTokenSenderTimestamp,
          tcTokenTimestamp: typeof c.tcTokenTimestamp === 'object' ? undefined : c.tcTokenTimestamp,
          workspaceId,
          sessionId
        }))

      for (const data of chatsTransformed) {
        await db.insert(chatTable)
          .values(data)
          .onConflictDoUpdate({
            target: [chatTable.pkId, chatTable.sessionId, chatTable.workspaceId],
            set: { ...data, sessionId, workspaceId }
          })
      }
      emitEvent('chats.upsert', clientId, { chats: chatsTransformed })
    } catch (e) {
      if (e instanceof Error) {
        emitEvent('chats.upsert', clientId, undefined, 'error', `An error occured during chats upsert: ${e.message}`)
      }
      console.log('Error on upsert chats')
    }
  }

  const update: BaileysEventHandler<'chats.update'> = async (updates) => {
    for (const update of updates) {
      try {
        const data = transformDrizzle(update) as MakeTransformedDrizzle<typeof chatTable.$inferInsert>

        if (update.id === undefined) {
          continue
        }

        const existingChat = await db
          .select()
          .from(chatTable)
          .where(
            and(
              eq(chatTable.id, update.id),
              eq(chatTable.sessionId, sessionId),
              eq(chatTable.workspaceId, workspaceId)
            )
          ).limit(1)

        if (existingChat.length === 0) {
          continue
        }

        const unreadCountUpdate = typeof data.unreadCount === 'number'
          ? data.unreadCount > 0
            ? sql`${chatTable.unreadCount} + ${data.unreadCount}`
            : data.unreadCount
          : undefined

        await db
          .update(chatTable)
          .set({
            ...data,
            ...(unreadCountUpdate !== undefined && {
              unreadCount: unreadCountUpdate
            })
          })
          .where(
            and(
              eq(chatTable.id, update.id),
              eq(chatTable.sessionId, sessionId),
              eq(chatTable.workspaceId, workspaceId)
            )
          )
          .returning({ pkId: chatTable.pkId })
        emitEvent('chats.update', clientId, { chats: data })
      } catch (e) {
        if (e instanceof Error) {
          emitEvent('chats.update', clientId, undefined, 'error', `An error occured during chats update: ${e.message}`)
        }
        console.log('Error on update chats')
      }
    }
  }

  const del: BaileysEventHandler<'chats.delete'> = async (ids) => {
    try {
      await db
        .delete(chatTable)
        .where(inArray(chatTable.id, ids))
      await db
        .delete(messagesTable)
        .where(inArray(messagesTable.remoteJid, ids))
      emitEvent('chats.delete', clientId, { chats: ids })
    } catch (e) {
      if (e instanceof Error) {
        emitEvent('chats.delete', clientId, undefined, 'error', `An error occured during chats delete: ${e.message}`)
      }
      console.log('Error on delete chats')
    }
  }

  const listen = (): void => {
    if (listening) return

    event.on('messaging-history.set', set)
    event.on('chats.upsert', upsert)
    event.on('chats.update', update)
    event.on('chats.delete', del)
    listening = true
  }

  const unlisten = (): void => {
    if (!listening) return

    event.off('messaging-history.set', set)
    event.off('chats.upsert', upsert)
    event.off('chats.update', update)
    event.off('chats.delete', del)
    listening = false
  }

  return { listen, unlisten }
}
