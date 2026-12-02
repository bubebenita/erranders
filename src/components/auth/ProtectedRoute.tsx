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
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5">
        <p role="status" className="text-sm font-medium text-[#737B73]">
          Checking your session…
        </p>
      </main>
    )
  }

  if (!user) {
    return (
      <Navigate
        to={allowedRole === 'admin' ? '/admin/login' : '/login'}
        replace
      />
    )
  }

  if (user.role !== allowedRole) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return <Outlet />
}
