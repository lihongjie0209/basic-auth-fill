export type AuthRule = {
  id: string
  pattern: string
  username: string
  password: string
  enabled: boolean
}

export const STORAGE_KEY = 'authRules'
