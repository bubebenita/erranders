import type { ReactNode } from 'react'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader from './DashboardHeader'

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
  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#252925] md:flex">
      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <DashboardHeader title={title} description={description} />

        <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}