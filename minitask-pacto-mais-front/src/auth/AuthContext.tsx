import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getStoredAuth, setStoredAuth } from '@/api/client'
import * as api from '@/api/endpoints'
import type { AuthUser, LoginChallenge } from '@/types'

function isLoginChallenge(value: AuthUser | LoginChallenge): value is LoginChallenge {
  return 'requires2fa' in value && value.requires2fa === true
}

interface AuthContextValue {
  user: AuthUser | null
  isAdmin: boolean
  login: (email: string, password: string) => Promise<LoginChallenge | null>
  complete2fa: (tempToken: string, code: string) => Promise<void>
  logout: () => void
  setUser: (user: AuthUser | null) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(() => getStoredAuth())

  const setUser = useCallback((next: AuthUser | null) => {
    setStoredAuth(next)
    setUserState(next)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password)
    if (isLoginChallenge(result)) {
      return result
    }
    setUser(result)
    return null
  }, [setUser])

  const complete2fa = useCallback(async (tempToken: string, code: string) => {
    const auth = await api.verify2fa(tempToken, code)
    setUser(auth)
  }, [setUser])

  const logout = useCallback(() => {
    setUser(null)
  }, [setUser])

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'ADMIN',
      login,
      complete2fa,
      logout,
      setUser,
    }),
    [user, login, complete2fa, logout, setUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return ctx
}
