import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import api, { setAuthToken } from '../services/api'

export type UserRole = 'gerente' | 'cliente'

export type AuthUser = {
  id: number
  nome: string
  email: string
  role: UserRole
  initials?: string
}

type LoginCredentials = {
  email: string
  password: string
}

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<AuthUser>
  logout: () => Promise<void>
}

const STORAGE_KEY = 'banif.auth'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      setIsLoading(false)
      return
    }

    try {
      const parsed = JSON.parse(stored) as { user: AuthUser; token: string }
      setUser(parsed.user)
      setToken(parsed.token)
      setAuthToken(parsed.token)
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = async ({ email, password }: LoginCredentials) => {
    const response = await api.post('/auth/login', { email, password })
    const authUser = response.data?.data?.user as AuthUser
    const authToken = response.data?.data?.token as string

    setUser(authUser)
    setToken(authToken)
    setAuthToken(authToken)
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        user: authUser,
        token: authToken,
      })
    )

    return authUser
  }

  const logout = async () => {
    try {
      if (token) {
        await api.post('/account/logout')
      }
    } finally {
      setUser(null)
      setToken(null)
      setAuthToken(null)
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      login,
      logout,
    }),
    [isLoading, token, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth precisa ser usado dentro de AuthProvider')
  }

  return context
}
