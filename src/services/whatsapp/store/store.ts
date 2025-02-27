import type { BaileysEventEmitter } from '@whiskeysockets/baileys'
import * as handlers from './handlers'

export class Store {
  private readonly chatHandler

  constructor (sessionId: string, workspaceId: string, event: BaileysEventEmitter) {
    this.chatHandler = handlers.chatHandler(sessionId, workspaceId, event)
    this.listen()
  }

  public listen (): void {
    this.chatHandler.listen()
  }

  public unlisten (): void {
    this.chatHandler.unlisten()
  }
}
