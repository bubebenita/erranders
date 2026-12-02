export type UserRole = 'customer' | 'tasker' | 'business' | 'admin'

export interface AppUser {
  id: string
  name: string
  email: string
  role: UserRole
  roles: UserRole[]
}

export type DemoUser = AppUser

export interface AuthContextType {
  user: AppUser | null
  loading: boolean
  login: (email: string, password: string, role: UserRole) => Promise<void>
  logout: () => Promise<void>
  register: (name: string, email: string, password: string, role: Exclude<UserRole, 'admin'>, additionalRoles?: Exclude<UserRole, 'admin'>[]) => Promise<boolean>
  resendConfirmation: (email: string) => Promise<void>
  switchRole: (role: UserRole) => void
}
