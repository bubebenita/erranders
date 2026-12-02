export type UserRole = 'customer' | 'tasker' | 'business' | 'admin'

export interface AppUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthContextType {
  user: AppUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<UserRole>
  logout: () => Promise<void>
  register: (
    name: string,
    email: string,
    password: string,
    role: Exclude<UserRole, 'admin'>,
    acceptedTerms: boolean,
  ) => Promise<{ emailConfirmationRequired: boolean }>
  sendPasswordReset: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}
