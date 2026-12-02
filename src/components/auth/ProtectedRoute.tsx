import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

interface ProtectedRouteProps {
  allowedRole: UserRole
}

export default function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-[#31545A]" role="status">Checking your session…</div>
  }

  if (!user) return <Navigate to={allowedRole === 'admin' ? '/admin/login' : '/login'} replace />

  if (!user.roles.includes(allowedRole)) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return <Outlet />
}
