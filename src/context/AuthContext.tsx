import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type {
  AuthContextType,
  DemoUser,
  UserRole,
} from '../types/auth'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'erranders-demo-user'

const demoAccounts: DemoUser[] = [
  {
    id: 'demo-customer',
    name: 'Demo Customer',
    email: 'customer@erranders.demo',
    role: 'customer',
  },
  {
    id: 'demo-tasker',
    name: 'Demo Tasker',
    email: 'tasker@erranders.demo',
    role: 'tasker',
  },
  {
    id: 'demo-business',
    name: 'Demo Business',
    email: 'business@erranders.demo',
    role: 'business',
  },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY)
      return savedUser ? JSON.parse(savedUser) as DemoUser : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [user])

  const login = (email: string, role: UserRole) => {
    if (role === 'admin') {
      throw new Error('Administrator sign-in is temporarily unavailable.')
    }

    const normalizedEmail = email.trim().toLowerCase()
    const account = demoAccounts.find((item) => item.email.toLowerCase() === normalizedEmail && item.role === role)
    if (account) { setUser({ ...account, roles: [account.role], role }); return }
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const registered = saved ? JSON.parse(saved) as DemoUser : null
      const roles = registered?.roles || (registered ? [registered.role] : [])
      if (registered && registered.email.toLowerCase() === normalizedEmail && roles.includes(role)) {
        setUser({ ...registered, roles, role })
        return
      }
    } catch {
      // Continue to the standard invalid-account response.
    }
    throw new Error('Demo account not found. Check the email and available workspace roles.')
  }

  const logout = () => {
    setUser(null)
  }

  const register = (name: string, email: string, role: UserRole, additionalRoles: UserRole[] = []) => {
    if (role === 'admin') {
      throw new Error('Administrator accounts cannot be registered.')
    }

    if (!name.trim() || !email.trim()) {
      throw new Error('Please provide your name and email.')
    }

    const newUser: DemoUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      roles: Array.from(new Set([role, ...additionalRoles].filter((item) => item !== 'admin'))),
    }

    if (newUser.roles?.includes('customer')) {
      const customerQueueKey = 'erranders-customer-verification'
      try {
        const existing = JSON.parse(localStorage.getItem(customerQueueKey) || '[]') as Array<Record<string, unknown>>
        const alreadyRegistered = existing.some((entry) => entry.id === newUser.id || entry.email === newUser.email)
        if (!alreadyRegistered) {
          existing.unshift({
            ...newUser,
            registeredAt: new Date().toISOString(),
            verificationStatus: 'Pending',
          })
          localStorage.setItem(customerQueueKey, JSON.stringify(existing))
        }
      } catch {
        // Registration should remain usable if demo storage is unavailable.
      }
    }

    setUser(newUser)
  }

  const switchRole = (role: UserRole) => {
    if (!user) throw new Error('Sign in before switching workspaces.')
    if (role === 'admin') {
      throw new Error('Administrator access requires a verified administrator session.')
    }
    const roles = user.roles || [user.role]
    if (!roles.includes(role)) throw new Error('This account does not have access to that workspace.')
    setUser({ ...user, role, roles })
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register, switchRole }}>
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
