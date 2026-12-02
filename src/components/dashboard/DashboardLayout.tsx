import type { ReactNode } from 'react'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader from './DashboardHeader'
import WorkspaceBottomNav from './WorkspaceBottomNav'
import { useAuth } from '../../context/AuthContext'

interface DashboardLayoutProps {
  children: ReactNode
  title: string
  description?: string
}

export default function DashboardLayout({
  children,
  title,
  description,
}: DashboardLayoutProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <div
      data-theme-scope={isAdmin ? "admin" : "workspace"}
      className={`min-h-screen md:flex ${
        isAdmin
          ? 'bg-[#F4F7FC] text-[#182D4C]'
          : 'bg-[#F5F5F0] text-[#252925]'
      }`}
    >
      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <DashboardHeader title={title} description={description} />

        <main className="mx-auto w-full max-w-[1500px] px-5 pt-8 pb-28 sm:px-8 lg:px-10 lg:py-10 md:pb-10">
          {children}
        </main>
        <WorkspaceBottomNav />
      </div>
    </div>
  )
}
