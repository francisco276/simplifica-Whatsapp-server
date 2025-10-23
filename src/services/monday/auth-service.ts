import env from '@/const/env'
import mondaySdk from 'monday-sdk-js'
import { AuthorizationCode } from 'simple-oauth2'

const monday = mondaySdk()

interface AuthManager {
  getAuthorizationUrl: (state: string) => string
  getToken: (code: string) => Promise<string>
}

class BaseAuthManager implements AuthManager {
  getAuthorizationUrl (state: string): string {
    throw new Error('Not implemented')
  }

  async getToken (code: string): Promise<string> {
    throw new Error('Not implemented')
  }
}

interface TokenResponse {
  access_token: string
  token_type: 'Bearer'
  scope: string
}

export class MondayAuthManager extends BaseAuthManager {
  getAuthorizationUrl (state: string): string {
    const client = this._getClient()
    const authorizationUrl = client.authorizeURL({
      state
    })

    return authorizationUrl
  }

  async getToken (code: string): Promise<string> {
    // @ts-expect-error
    const response: TokenResponse = await monday.oauthToken(code, env.MONDAY_OAUTH_CLIENT_ID, env.MONDAY_OAUTH_CLIENT_SECRET)
    return response?.access_token
  }

  private _getClient (): AuthorizationCode {
    return new AuthorizationCode({
      client: {
        id: env.MONDAY_OAUTH_CLIENT_ID,
        secret: env.MONDAY_OAUTH_CLIENT_SECRET
      },
      auth: {
        tokenHost: env.MONDAY_OAUTH_HOST,
        tokenPath: env.MONDAY_OAUTH_TOKEN_PATH,
        authorizePath: env.MONDAY_OAUTH_AUTHORIZE_PATH
      }
    })
  }
}
