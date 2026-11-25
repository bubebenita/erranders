import { Bell, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'

interface DashboardHeaderProps {
  title: string
  description?: string
}

export default function DashboardHeader({
  title,
  description,
}: DashboardHeaderProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [isDark, setIsDark] = useState(() => localStorage.getItem('erranders-theme') === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    localStorage.setItem('erranders-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const theme = isAdmin
    ? {
        header: 'border-[#DCE5F2] bg-[#F4F7FC]/95',
        title: 'text-[#102A56]',
        description: 'text-[#64748B]',
        notification:
          'border-[#DCE5F2] text-[#315E9B] hover:bg-[#EDF3FB]',
        indicator: 'bg-[#4F8FE8]',
        avatar: 'bg-[#315E9B]',
        role: 'text-[#64748B]',
      }
    : {
        header: 'border-[#E3E5DE] bg-[#F5F5F0]/95',
        title: 'text-[#252925]',
        description: 'text-[#737B73]',
        notification:
          'border-[#DFE2D9] text-[#31545A] hover:bg-[#E8EBE2]',
        indicator: 'bg-[#B6C98A]',
        avatar: 'bg-[#31545A]',
        role: 'text-[#858C83]',
      }

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl ${theme.header}`}
    >
      <div className="flex min-h-[80px] items-center justify-between gap-3 px-5 pl-16 sm:px-8 sm:pl-20 md:pl-8 lg:px-10">

        {/* Page heading */}
        <div className="min-w-0">
          <h1 className={`truncate text-xl font-bold tracking-[-0.6px] sm:text-2xl ${theme.title}`}>
            {title}
          </h1>

          {description && (
            <p className={`mt-1 hidden text-[13px] leading-relaxed sm:block ${theme.description}`}>
              {description}
            </p>
          )}
        </div>

        {/* Header actions */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">

          <button type="button" onClick={() => setIsDark((current) => !current)} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${isAdmin ? 'border-[#DCE5F2] text-[#315E9B] hover:bg-[#EDF3FB]' : 'border-[#DFE2D9] text-[#31545A] hover:bg-[#E8EBE2]'}`}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl border bg-white transition-colors ${theme.notification}`}
          >
            <Bell size={19} strokeWidth={1.8} />

            <span
              className={`absolute right-[9px] top-[8px] h-2 w-2 rounded-full ring-2 ring-white ${theme.indicator}`}
            />
          </button>

          {/* User information */}
          <div className="hidden text-right sm:block">
            <p className={`max-w-[160px] truncate text-sm font-semibold ${theme.title}`}>
              {user?.name}
            </p>

            <p className={`mt-0.5 text-xs capitalize ${theme.role}`}>
              {user?.role} account
            </p>
          </div>

          {/* Avatar */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm ${theme.avatar}`}
            aria-label={`${user?.name}'s profile`}
          >
            {user?.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}