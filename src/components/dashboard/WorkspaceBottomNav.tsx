import { NavLink, useLocation } from 'react-router-dom'
import { Home, ClipboardList, Search, Store, BriefcaseBusiness, Wallet } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const customerItems = [
  { label: 'Home', path: '/dashboard', icon: Home, end: true },
  { label: 'My errands', path: '/dashboard/errands', icon: ClipboardList },
  { label: 'Find taskers', path: '/dashboard/taskers', icon: Search },
  { label: 'Marketplace', path: '/marketplace', icon: Store },
]

const taskerItems = [
  { label: 'Home', path: '/tasker/dashboard', icon: Home, end: true },
  { label: 'Discover', path: '/tasker/opportunities', icon: Search },
  { label: 'My jobs', path: '/tasker/jobs', icon: ClipboardList },
  { label: 'Earnings', path: '/tasker/earnings', icon: Wallet },
]

export default function WorkspaceBottomNav() {
  const { user } = useAuth()
  const location = useLocation()
  const role = location.pathname.startsWith('/tasker') ? 'tasker' : user?.role === 'tasker' ? 'tasker' : 'customer'
  if (!user || !['customer', 'tasker'].includes(user.role)) return null

  const items = role === 'tasker' ? taskerItems : customerItems

  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DFE2D9] bg-white/95 px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-[0_-8px_24px_rgba(37,41,37,0.06)] backdrop-blur-xl md:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1">
        {items.map(({ label, path, icon: Icon, end }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={end}
              aria-current={location.pathname === path ? 'page' : undefined}
              className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors ${isActive ? 'bg-[#E8EBE2] text-[#31545A]' : 'text-[#858C83] hover:bg-[#F5F5F0] hover:text-[#31545A]'}`}
            >
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
