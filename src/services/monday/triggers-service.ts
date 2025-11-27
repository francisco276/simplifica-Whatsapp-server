import fetch from 'node-fetch'
import env from '@/const/env'

export const triggerMondayIntegration = async (webhookUrl: string, data = {}): Promise<void> => {
  await fetch(webhookUrl, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      Authorization: env.MONDAY_SIGNING_SECRET
    },
    body: JSON.stringify({
      trigger: {
        outputFields: {
          ...data
        }
      }
    })
  })
}
