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

  // Fail closed: browser-stored demo roles are never sufficient for admin access.
  // Re-enable this route only after Supabase session + server-side admin authorization
  // are implemented and verified.
  if (allowedRole === 'admin') {
    return <Navigate to="/admin/login" replace />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const roles = user.roles || [user.role]
  if (!roles.includes(allowedRole)) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return <Outlet />
}
