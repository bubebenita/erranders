import {
  ArrowUpRight,
  Bell,
  ClipboardList,
  Clock3,
  MapPin,
  Plus,
  Search,
  Settings,
  Wallet,
  LogOut,
  LayoutDashboard,
} from 'lucide-react'

import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const stats = [
  {
    label: 'Total errands',
    value: '08',
    icon: ClipboardList,
  },
  {
    label: 'In progress',
    value: '02',
    icon: Clock3,
  },
  {
    label: 'Completed',
    value: '06',
    icon: Wallet,
  },
]

const recentErrands = [
  {
    title: 'Pick up food from the cafeteria',
    location: 'Inside School',
    date: 'Today',
    price: '₦1,500',
    status: 'In progress',
  },
  {
    title: 'Buy groceries from the market',
    location: 'Eziobodo',
    date: 'Yesterday',
    price: '₦2,000',
    status: 'Completed',
  },
  {
    title: 'Deliver a package to Hostel B',
    location: 'Hostel B',
    date: 'Nov 20',
    price: '₦1,000',
    status: 'Completed',
  },
]

function CustomerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#252925] md:flex">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#DFE2D9] bg-white p-6 md:flex md:flex-col">

        <Link to="/" className="mb-12 text-2xl font-bold tracking-tight">
          errand<span className="text-[#31545A]">ers.</span>
        </Link>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Workspace
        </p>

        <nav className="space-y-2">
          <a
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl bg-[#31545A] px-4 py-3 text-sm font-medium text-white"
          >
            <LayoutDashboard size={18} />
            Overview
          </a>

          <a
            href="/dashboard/errands"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-[#F5F5F0]"
          >
            <ClipboardList size={18} />
            My errands
          </a>

          <a
            href="/dashboard/browse"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-[#F5F5F0]"
          >
            <Search size={18} />
            Find taskers
          </a>

          <a
            href="/dashboard/marketplace"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-[#F5F5F0]"
          >
            <MapPin size={18} />
            Marketplace
          </a>
        </nav>

        <div className="mt-auto space-y-2">
          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-600 hover:bg-[#F5F5F0]">
            <Settings size={18} />
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1">

        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-[#DFE2D9] bg-white px-5 py-5 md:px-10">
          <div>
            <p className="text-sm text-gray-500">Customer workspace</p>
            <h1 className="text-lg font-semibold">Dashboard</h1>
          </div>

          <button
            aria-label="Notifications"
            className="rounded-full border border-[#DFE2D9] p-3 transition hover:bg-[#F5F5F0]"
          >
            <Bell size={19} />
          </button>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-10">

          {/* Welcome */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl bg-[#31545A] p-7 text-white md:flex-row md:items-center md:p-10">
            <div>
              <p className="mb-2 text-sm text-white/70">
                Welcome back
              </p>

              <h2 className="text-2xl font-semibold md:text-3xl">
                Hello, {user?.name || 'there'}.
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-white/75">
                What do you need help with today? Post an errand
                and let someone take it off your hands.
              </p>
            </div>

            <Link
              to="/dashboard/post-errand"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B6C98A] px-5 py-3 font-semibold text-[#252925] transition hover:bg-[#c8d7a5]"
            >
              <Plus size={18} />
              Post an errand
            </Link>
          </section>

          {/* Stats */}
          <section className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#DFE2D9] bg-white p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <Icon size={20} className="text-[#31545A]" />
                  </div>

                  <p className="text-3xl font-semibold">{stat.value}</p>
                </div>
              )
            })}
          </section>

          {/* Recent errands */}
          <section className="rounded-2xl border border-[#DFE2D9] bg-white">

            <div className="flex items-center justify-between border-b border-[#DFE2D9] p-5 md:px-7">
              <div>
                <h3 className="font-semibold">Recent errands</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Keep track of your latest requests.
                </p>
              </div>

              <Link
                to="/dashboard/errands"
                className="flex items-center gap-1 text-sm font-semibold text-[#31545A]"
              >
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="divide-y divide-[#DFE2D9]">
              {recentErrands.map((errand) => (
                <div
                  key={errand.title}
                  className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center md:px-7"
                >
                  <div>
                    <h4 className="font-medium">{errand.title}</h4>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {errand.location}
                      </span>

                      <span>{errand.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 md:justify-end">
                    <span className="font-semibold">{errand.price}</span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        errand.status === 'Completed'
                          ? 'bg-[#EAF1DF] text-[#536D35]'
                          : 'bg-[#FFF2D9] text-[#946B22]'
                      }`}
                    >
                      {errand.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}

export default CustomerDashboard