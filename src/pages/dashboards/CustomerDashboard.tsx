import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Wallet,
} from 'lucide-react'

import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { STORAGE, formatNaira, getErrands, readList, type TaskerServiceBooking } from '../../lib/erranders-demo'

const quickActions = [
  {
    title: 'Post an errand',
    description: 'Tell us what you need done.',
    icon: Plus,
    href: '/dashboard/post-errand',
  },
  {
    title: 'Find a tasker',
    description: 'Browse available taskers.',
    icon: Search,
    href: '/dashboard/taskers',
  },
  {
    title: 'Explore marketplace',
    description: 'Discover businesses around you.',
    icon: ShoppingBag,
    href: '/marketplace',
  },
]

export default function CustomerDashboard() {
  const { user } = useAuth()

  const firstName = user?.name.split(' ')[0] || 'there'
  const customerErrands = getErrands().filter((item) => item.customerId === user?.id)
  const serviceBookings = readList<TaskerServiceBooking>(STORAGE.serviceBookings).filter((item) => item.customerId === user?.id)
  const activeCount = customerErrands.filter((item) => ['Assigned', 'In progress', 'Awaiting confirmation'].includes(item.status)).length + serviceBookings.filter((item) => ['Accepted', 'In progress', 'Awaiting confirmation'].includes(item.status)).length
  const completedCount = customerErrands.filter((item) => item.status === 'Completed').length + serviceBookings.filter((item) => item.status === 'Completed').length
  const totalSpent = customerErrands.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + (item.agreedPrice ?? item.price), 0) + serviceBookings.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + (item.agreedPrice ?? item.proposedPrice), 0)
  const stats = [
    { label: 'Active errands', value: String(activeCount).padStart(2, '0'), detail: 'Currently assigned or in progress', icon: Clock3 },
    { label: 'Completed errands', value: String(completedCount).padStart(2, '0'), detail: 'Customer-confirmed deliveries', icon: CheckCircle2 },
    { label: 'Total spent', value: formatNaira(totalSpent), detail: 'Confirmed task fees only', icon: Wallet },
  ]
  const recentErrands = customerErrands.slice(0, 3).map((item) => ({ id: item.id, title: item.title, location: item.destination, date: new Date(item.createdAt).toLocaleDateString('en-NG'), price: formatNaira(item.agreedPrice ?? item.price), status: item.status === 'Completed' ? 'Completed' : item.status === 'Pending review' || item.status === 'Open' ? 'Finding tasker' : 'In progress' }))


  return (
    <DashboardLayout
      title="Overview"
      description="Your errands and activity at a glance."
    >
      <div className="space-y-8">
        {/* Welcome section */}
        <section className="flex flex-col justify-between gap-5 rounded-[24px] bg-[#351B2B] p-6 text-white shadow-[0_20px_55px_rgba(53,27,43,0.14)] sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm text-white/70">Your customer dashboard</p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {firstName}.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
              What do you need help with today? Post an errand and let someone
              nearby handle it.
            </p>
          </div>

          <Link
            to="/dashboard/post-errand"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F28C45] px-5 py-3 text-sm font-semibold text-[#241820] transition hover:bg-[#F6A66E]"
          >
            Post an errand
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* Demo notice */}
        <div className="flex items-start gap-3 rounded-lg border border-[#E8DCD2] bg-white px-4 py-3">
          <div className="mt-0.5 rounded-full bg-[#E8EBE2] p-1.5 text-[#351B2B]">
            <Package size={15} />
          </div>

          <p className="text-xs leading-5 text-[#74665F]">
            <span className="font-semibold text-[#241820]">Demo dashboard.</span>{' '}
            The activity and figures below are sample data. Real account
            activity will appear when the backend is connected.
          </p>
        </div>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Your activity</h3>
            <p className="mt-1 text-sm text-[#83766E]">
              A quick look at your Errandas activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map(({ label, value, detail, icon: Icon }) => (
              <div
                key={label}
                className="rounded-xl border border-[#E8DCD2] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#74665F]">{label}</span>

                  <div className="rounded-lg bg-[#E8EBE2] p-2 text-[#351B2B]">
                    <Icon size={19} />
                  </div>
                </div>

                <p className="mt-5 text-2xl font-semibold tracking-tight">
                  {value}
                </p>

                <p className="mt-1 text-xs text-[#83766E]">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick actions */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Quick actions</h3>
            <p className="mt-1 text-sm text-[#83766E]">
              Get things moving.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {quickActions.map(({ title, description, icon: Icon, href }) => (
              <Link
                key={title}
                to={href}
                className="group flex items-center justify-between gap-4 rounded-xl border border-[#E8DCD2] bg-white p-5 transition hover:border-[#351B2B] hover:shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-[#E8EBE2] p-3 text-[#351B2B]">
                    <Icon size={21} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">{title}</h4>
                    <p className="mt-1 text-xs text-[#83766E]">
                      {description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={17}
                  className="shrink-0 text-[#83766E] transition group-hover:translate-x-1 group-hover:text-[#351B2B]"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* Recent errands */}
        <section className="overflow-hidden rounded-xl border border-[#E8DCD2] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E6DE] px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold">Recent errands</h3>
              <p className="mt-1 text-xs text-[#83766E]">
                Keep track of your latest requests.
              </p>
            </div>

            <Link
              to="/dashboard/errands"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#351B2B] hover:underline"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E6DE]">
            {recentErrands.map((errand) => (
              <div
                key={errand.id}
                className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#F7F1E8] p-3 text-[#351B2B]">
                    <Package size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">{errand.title}</h4>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#83766E]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} />
                        {errand.location}
                      </span>

                      <span>{errand.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-sm font-semibold">{errand.price}</span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      errand.status === 'Completed'
                        ? 'bg-[#E8EBE2] text-[#42634A]'
                        : errand.status === 'In progress'
                          ? 'bg-[#F5EEDB] text-[#92712F]'
                          : 'bg-[#E8EDF0] text-[#486774]'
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
    </DashboardLayout>
  )
}