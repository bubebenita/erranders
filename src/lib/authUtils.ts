import type { UserRole } from '../types/auth'

export function getDashboardPath(role: UserRole) {
  const paths: Record<UserRole, string> = {
    customer: '/dashboard',
    tasker: '/tasker/dashboard',
    business: '/business/dashboard',
    admin: '/admin',
  }

  return paths[role]
}