import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'

import { supabase } from '../lib/supabase'
import type { AppUser, AuthContextType, UserRole } from '../types/auth'

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const TERMS_VERSION = '2026-12-03'

function isPublicRole(value: unknown): value is Exclude<UserRole, 'admin'> {
  return value === 'customer' || value === 'tasker' || value === 'business'
}

async function mapAuthUser(authUser: User): Promise<AppUser> {
  const [profileResult, roleResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name')
      .eq('id', authUser.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', authUser.id)
      .eq('role', 'admin')
      .maybeSingle(),
  ])

  if (profileResult.error) throw profileResult.error
  if (roleResult.error) throw roleResult.error

  const metadata = authUser.user_metadata ?? {}
  const role: UserRole =
    roleResult.data?.role === 'admin'
      ? 'admin'
      : isPublicRole(metadata.account_type)
        ? metadata.account_type
        : 'customer'

  return {
    id: authUser.id,
    name:
      profileResult.data?.full_name ||
      metadata.full_name ||
      authUser.email?.split('@')[0] ||
      'Errandas user',
    email: authUser.email ?? '',
    role,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  const syncSession = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const appUser = await mapAuthUser(session.user)
      setUser(appUser)
    } catch (error) {
      console.error('Unable to load the signed-in Errandas user:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    void supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active) return
      if (error) {
        console.error('Unable to restore the Errandas session:', error)
        setUser(null)
        setLoading(false)
        return
      }
      void syncSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer database reads until Supabase releases its internal auth lock.
      window.setTimeout(() => {
        if (active) void syncSession(session)
      }, 0)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [syncSession])

  const login = async (email: string, password: string): Promise<UserRole> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error) throw error
    if (!data.user || !data.session) {
      throw new Error('Sign-in did not return an active session.')
    }

    const appUser = await mapAuthUser(data.user)
    setUser(appUser)
    return appUser.role
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  const register = async (
    name: string,
    email: string,
    password: string,
    role: Exclude<UserRole, 'admin'>,
    acceptedTerms: boolean,
  ) => {
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanName || !cleanEmail || !password) {
      throw new Error('Please complete all required fields.')
    }
    if (!acceptedTerms) {
      throw new Error('You must accept the Terms and Conditions to continue.')
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          account_type: role,
          accepted_terms_version: TERMS_VERSION,
        },
        emailRedirectTo: `${window.location.origin}/login?verified=1`,
      },
    })

    if (error) throw error
    if (!data.user) throw new Error('Account creation did not complete.')

    if (data.session) {
      const appUser = await mapAuthUser(data.user)
      setUser(appUser)
    }

    return { emailConfirmationRequired: !data.session }
  }

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: `${window.location.origin}/reset-password` },
    )
    if (error) throw error
  }

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        register,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
