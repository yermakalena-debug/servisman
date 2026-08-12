import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { getStoredToken, setStoredToken } from '@/api/tokenStorage'
import { login as loginRequest } from '@/api/endpoints'
import type { LoginRequestDto, TokenDto } from '@/api/types'

interface AuthContextValue {
  token: TokenDto | null
  isAuthenticated: boolean
  isDeviceServicer: boolean
  login: (payload: LoginRequestDto) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<TokenDto | null>(() => getStoredToken())

  const login = useCallback(async (payload: LoginRequestDto) => {
    const result = await loginRequest(payload)
    setStoredToken(result)
    setToken(result)
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setToken(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      isAuthenticated: !!token,
      isDeviceServicer: token?.role?.type === 'DEVICE_SERVICER',
      login,
      logout,
    }),
    [token, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider')
  return ctx
}
