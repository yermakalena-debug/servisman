import { TOKEN_STORAGE_KEY } from './config'
import type { TokenDto } from './types'

export function getStoredToken(): TokenDto | null {
  const raw = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as TokenDto
  } catch {
    return null
  }
}

export function setStoredToken(token: TokenDto | null): void {
  if (!token) {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    return
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(token))
}
