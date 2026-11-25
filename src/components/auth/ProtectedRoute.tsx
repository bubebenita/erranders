import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

interface ProtectedRouteProps {
  allowedRole: UserRole
}

export default function ProtectedRoute({
  allowedRole,
}: ProtectedRouteProps) {
  const { user } = useAuth()

  if (!user) {
    return (
      <Navigate
        to={allowedRole === 'admin' ? '/admin/login' : '/login'}
        replace
      />
    )
  }

  const roles = user.roles || [user.role]
  if (!roles.includes(allowedRole)) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return <Outlet />
}