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
  {
    id: 'demo-admin',
    name: 'Demo Administrator',
    email: 'admin@erranders.demo',
    role: 'admin',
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
    const account = demoAccounts.find(
      (item) =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.role === role,
    )

    if (!account) {
      throw new Error('Demo account not found. Check the email and role.')
    }

    setUser(account)
  }

  const logout = () => {
    setUser(null)
  }

  const register = (name: string, email: string, role: UserRole) => {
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
    }

    setUser(newUser)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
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