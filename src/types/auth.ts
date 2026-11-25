export type UserRole =
  | 'customer'
  | 'tasker'
  | 'business'
  | 'admin'

export interface DemoUser {
  id: string
  name: string
  email: string
  role: UserRole
  roles?: UserRole[]
}

export interface AuthContextType {
  user: DemoUser | null
  login: (email: string, role: UserRole) => void
  logout: () => void
  register: (name: string, email: string, role: UserRole, additionalRoles?: UserRole[]) => void
  switchRole: (role: UserRole) => void
}