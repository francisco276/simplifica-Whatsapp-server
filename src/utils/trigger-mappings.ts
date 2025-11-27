/* eslint-disable @typescript-eslint/no-extraneous-class */

import { jidToFormatedPhone } from '@/utils/whatsapp'
import { contactTable } from '@/db/schema'
import { InferSelectModel } from 'drizzle-orm'

export type Contact = InferSelectModel<typeof contactTable>

export interface ContactTriggerPayload {
  contact: {
    name: string
    phone: string | null
  }
}

export default class TriggerMappings {
  public static createContactTriggerPayload (contact: Contact): ContactTriggerPayload {
    const { name: contactName, verifiedName, notify, id } = contact
    const name = contactName ?? verifiedName ?? notify ?? jidToFormatedPhone(id) ?? 'Nombre no disponible'
    const phone = jidToFormatedPhone(id)

    return { contact: { name, phone } }
  }
}
