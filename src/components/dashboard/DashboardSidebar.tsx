import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ClipboardList,
  Search,
  MessageSquare,
  UserRound,
  Users,
  Store,
  Settings,
  LogOut,
  Menu,
  X,
  BriefcaseBusiness,
  ShieldCheck,
  Package,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const navigation = {
  customer: [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My errands', path: '/dashboard/errands', icon: ClipboardList },
    { label: 'Find taskers', path: '/dashboard/taskers', icon: Search },
    { label: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
    { label: 'Marketplace', path: '/marketplace', icon: Store },
    { label: 'My profile', path: '/dashboard/profile', icon: UserRound },
  ],
  tasker: [
    { label: 'Overview', path: '/tasker/dashboard', icon: LayoutDashboard },
    { label: 'Verification', path: '/tasker/verification', icon: ShieldCheck },
    { label: 'Opportunities', path: '/tasker/opportunities', icon: Search },
    { label: 'My jobs', path: '/tasker/jobs', icon: ClipboardList },
    { label: 'Messages', path: '/tasker/messages', icon: MessageSquare },
    { label: 'Earnings', path: '/tasker/earnings', icon: BriefcaseBusiness },
    { label: 'My profile', path: '/tasker/profile', icon: UserRound },
  ],
  business: [
    { label: 'Overview', path: '/business/dashboard', icon: LayoutDashboard },
    { label: 'Verification', path: '/business/verification', icon: ShieldCheck },
    { label: 'My storefront', path: '/business/storefront', icon: Store },
    { label: 'Products & services', path: '/business/products', icon: Package },
    { label: 'Orders & enquiries', path: '/business/orders', icon: ClipboardList },
    { label: 'My profile', path: '/business/profile', icon: UserRound },
  ],
  admin: [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Tasker verification', path: '/admin/taskers', icon: ShieldCheck },
    { label: 'Task verification', path: '/admin/tasks', icon: ClipboardList },
    { label: 'Business verification', path: '/admin/businesses', icon: Store },
    { label: 'Customer verification', path: '/admin/customers', icon: Users },
    { label: 'User management', path: '/admin/users', icon: UserRound },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ],
}

const roleLabels = {
  customer: 'Customer account',
  tasker: 'Tasker workspace',
  business: 'Business workspace',
  admin: 'Administration',
}

const dashboardPaths = [
  '/dashboard',
  '/tasker/dashboard',
  '/business/dashboard',
  '/admin',
]

export default function DashboardSidebar() {
  const { user, logout, switchRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!mobileOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [mobileOpen])

  if (!user) return null

  const activeRole = location.pathname.startsWith('/tasker') ? 'tasker' : location.pathname.startsWith('/business') ? 'business' : location.pathname.startsWith('/admin') ? 'admin' : 'customer'
  const isAdmin = activeRole === 'admin'
  const links = navigation[activeRole]

  const theme = isAdmin
    ? {
        sidebar: 'bg-[#102A56] border-[#1E3A66]',
        brand: 'text-white',
        brandAccent: 'text-[#9CC4F5]',
        muted: 'text-[#A9C2E5]',
        divider: 'border-white/10',
        active: 'bg-[#244A7D] text-white',
        inactive: 'text-[#C1D2E9] hover:bg-[#193963] hover:text-white',
        profile: 'bg-[#18365F]',
        avatar: 'bg-[#426FAE]',
        logout: 'text-red-200 hover:bg-white/10',
        mobileButton: 'border-[#DCE5F2] text-[#315E9B]',
      }
    : {
        sidebar: 'bg-white border-[#E3E5DE]',
        brand: 'text-[#252925]',
        brandAccent: 'text-[#78916A]',
        muted: 'text-[#899188]',
        divider: 'border-[#EEF0EA]',
        active: 'bg-[#E8EBE2] text-[#31545A]',
        inactive: 'text-[#737B73] hover:bg-[#F5F5F0] hover:text-[#31545A]',
        profile: 'bg-[#F5F5F0]',
        avatar: 'bg-[#31545A]',
        logout: 'text-[#A35E5E] hover:bg-red-50',
        mobileButton: 'border-[#DFE2D9] text-[#31545A]',
      }

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate(isAdmin ? '/admin/login' : '/login')
  }

  return (
    <>
      {/* Keep the menu trigger outside the drawer; the close control lives inside it. */}
      {!mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={false}
          aria-controls="dashboard-sidebar"
          className={`fixed left-4 top-4 z-[60] rounded-xl border bg-white p-3 shadow-sm transition hover:bg-gray-50 md:hidden ${theme.mobileButton}`}
        >
          <Menu size={20} />
        </button>
      )}

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] md:hidden"
          aria-label="Close navigation overlay"
        />
      )}

      {/* Sidebar */}
      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${theme.sidebar} ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand and mobile close control */}
        <div className={`border-b px-6 py-6 ${theme.divider}`}>
          <div className="flex items-center justify-between gap-3">
            <NavLink
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`flex min-w-0 items-center gap-3 text-[25px] font-bold tracking-[-1.2px] ${theme.brand}`}
            >
              <img src="/errandas-mark.svg" alt="" aria-hidden="true" className="brand-mark h-9 w-9 shrink-0" />
              <span>errandas<span className={theme.brandAccent}>.</span></span>
            </NavLink>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border md:hidden ${theme.mobileButton}`}
            >
              <X size={20} />
            </button>
          </div>

          <p className={`mt-2 text-xs font-medium tracking-wide ${theme.muted}`}>
            {roleLabels[activeRole]}
          </p>
        </div>

        {/* Navigation links */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-1 overflow-y-auto px-4 py-6"
        >
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={dashboardPaths.includes(path)}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? theme.active
                    : theme.inactive
                }`
              }
            >
              <Icon
                size={19}
                strokeWidth={1.8}
                className="shrink-0 transition-transform group-hover:scale-105"
              />

              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User profile and logout */}
        <div className={`border-t p-4 ${theme.divider}`}>
          <div className={`mb-4 flex items-center gap-3 rounded-xl p-3 ${theme.profile}`}>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${theme.avatar}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className={`truncate text-sm font-semibold ${isAdmin ? 'text-white' : 'text-[#252925]'}`}>
                {user.name}
              </p>

              <p className={`truncate text-xs ${theme.muted}`}>
                {user.email}
              </p>
            </div>
          </div>

          {(user.roles || [user.role]).includes('customer') && (user.roles || [user.role]).includes('tasker') && (
            <button
              type="button"
              onClick={() => { const nextRole = activeRole === 'tasker' ? 'customer' : 'tasker'; switchRole(nextRole); navigate(nextRole === 'tasker' ? '/tasker/dashboard' : '/dashboard'); setMobileOpen(false) }}
              className="mb-2 flex w-full items-center justify-between rounded-xl border border-[#DFE2D9] px-4 py-3 text-xs font-semibold text-[#31545A] hover:bg-[#F5F5F0]"
            >
              Switch to {activeRole === 'tasker' ? 'customer' : 'tasker'} workspace
              <ArrowRight size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${theme.logout}`}
          >
            <LogOut size={18} strokeWidth={1.8} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}