import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { AuthContextType, AppUser, UserRole } from '../types/auth'
import { supabase } from '../lib/supabase'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const PUBLIC_ROLES: UserRole[] = ['customer', 'tasker', 'business']

function getPublicRoles(value: unknown): UserRole[] {
  if (!Array.isArray(value)) return []
  return value.filter((role): role is UserRole =>
    typeof role === 'string' && PUBLIC_ROLES.includes(role as UserRole),
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  const loadAppUser = useCallback(async (authUser: {
    id: string
    email?: string
    user_metadata?: Record<string, unknown>
  }) => {
    const metadata = authUser.user_metadata ?? {}
    const [{ data: profile }, { data: adminRole, error: roleError }] = await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', authUser.id).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', authUser.id).eq('role', 'admin').maybeSingle(),
    ])

    if (roleError) throw roleError

    const publicRoles = getPublicRoles(metadata.account_roles)
    const roles: UserRole[] = adminRole?.role === 'admin'
      ? ['admin']
      : publicRoles.length
        ? publicRoles
        : getPublicRoles([metadata.account_role])

    if (roles.length === 0) {
      throw new Error('Your account has no valid Errandas workspace. Contact support.')
    }

    const preferredRole = metadata.account_role
    const activeRole: UserRole = roles.includes('admin')
      ? 'admin'
      : roles.includes(preferredRole as UserRole)
        ? preferredRole as UserRole
        : roles[0]

    setUser({
      id: authUser.id,
      name: profile?.full_name || String(metadata.full_name || ''),
      email: authUser.email || '',
      role: activeRole,
      roles,
    })
  }, [])

  useEffect(() => {
    let active = true

    const initialize = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) throw error
        if (session?.user && active) await loadAppUser(session.user)
        else if (active) setUser(null)
      } catch (error) {
        console.error('Unable to restore Errandas session:', error)
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    void initialize()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (!session?.user) {
        setUser(null)
        setLoading(false)
        return
      }
      queueMicrotask(() => {
        if (active) {
          void loadAppUser(session.user).catch((error: unknown) => {
            console.error('Unable to load Errandas account:', error)
            if (active) setUser(null)
          }).finally(() => {
            if (active) setLoading(false)
          })
        }
      })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadAppUser])

  const login: AuthContextType['login'] = async (email, password, role) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error) throw error
    if (!data.user) throw new Error('Sign in did not return a user account.')

    const metadata = data.user.user_metadata ?? {}
    const [{ data: profile }, { data: adminRole, error: roleError }] = await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', data.user.id).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', data.user.id).eq('role', 'admin').maybeSingle(),
    ])
    if (roleError) {
      await supabase.auth.signOut()
      throw roleError
    }

    const publicRoles = getPublicRoles(metadata.account_roles)
    const roles: UserRole[] = adminRole?.role === 'admin'
      ? ['admin']
      : publicRoles.length
        ? publicRoles
        : getPublicRoles([metadata.account_role])

    if (!roles.includes(role)) {
      await supabase.auth.signOut()
      throw new Error('This account does not have access to the selected workspace.')
    }

    setUser({
      id: data.user.id,
      name: profile?.full_name || String(metadata.full_name || ''),
      email: data.user.email || '',
      role,
      roles,
    })
  }

  const logout: AuthContextType['logout'] = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  const register: AuthContextType['register'] = async (name, email, password, role, additionalRoles = []) => {
    if (!name.trim() || !email.trim() || !password) {
      throw new Error('Please complete all required fields.')
    }
    if (password.length < 8) {
      throw new Error('Your password must be at least 8 characters.')
    }

    const roles = Array.from(new Set([role, ...additionalRoles])).filter((item) =>
      PUBLIC_ROLES.includes(item),
    )
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          account_role: role,
          account_roles: roles,
        },
        emailRedirectTo: window.location.origin,
      },
    })

    if (error) throw error
    if (data.session?.user) {
      await loadAppUser(data.session.user)
      return true
    }
    return false
  }

  const resendConfirmation: AuthContextType['resendConfirmation'] = async (email) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) throw error
  }

  const switchRole: AuthContextType['switchRole'] = (role) => {
    if (!user) throw new Error('Sign in before switching workspaces.')
    if (!user.roles.includes(role)) {
      throw new Error('This account does not have access to that workspace.')
    }
    setUser({ ...user, role })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, resendConfirmation, switchRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
