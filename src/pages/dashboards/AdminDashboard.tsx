import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Clock3,
  FileCheck,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'

const stats = [
  {
    label: 'Total users',
    value: '1,248',
    change: '+12% this month',
    icon: Users,
  },
  {
    label: 'Registered taskers',
    value: '186',
    change: '24 pending approval',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Registered businesses',
    value: '64',
    change: '8 awaiting review',
    icon: Building2,
  },
  {
    label: 'Total errands',
    value: '532',
    change: '46 currently active',
    icon: FileCheck,
  },
]

const verificationQueues = [
  {
    title: 'Tasker verification',
    description: 'Review student and tasker applications.',
    pending: 24,
    icon: ShieldCheck,
    href: '/admin/taskers',
  },
  {
    title: 'Task verification',
    description: 'Review individual errand listings.',
    pending: 12,
    icon: FileCheck,
    href: '/admin/tasks',
  },
  {
    title: 'Business verification',
    description: 'Review business registrations and details.',
    pending: 8,
    icon: Building2,
    href: '/admin/businesses',
  },
  {
    title: 'Customer verification',
    description: 'Approve newly registered customer accounts.',
    pending: 0,
    icon: Users,
    href: '/admin/customers',
  },
]

const recentActivity = [
  {
    title: 'New tasker application',
    description: 'A student submitted a verification application.',
    time: '10 minutes ago',
    type: 'Tasker',
  },
  {
    title: 'New business registration',
    description: 'A business submitted its storefront for review.',
    time: '35 minutes ago',
    type: 'Business',
  },
  {
    title: 'New errand submitted',
    description: 'A customer posted a new delivery request.',
    time: '1 hour ago',
    type: 'Errand',
  },
  {
    title: 'New customer registered',
    description: 'A new customer account was created.',
    time: '2 hours ago',
    type: 'User',
  },
]

const managementLinks = [
  {
    title: 'Manage users',
    description: 'View and manage customer and tasker accounts.',
    icon: Users,
    href: '/admin/users',
  },
  {
    title: 'Manage businesses',
    description: 'Review business profiles and storefronts.',
    icon: Building2,
    href: '/admin/businesses',
  },
  {
    title: 'Manage errands',
    description: 'Monitor posted errands and assignments.',
    icon: FileCheck,
    href: '/admin/tasks',
  },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const [pendingCustomers, setPendingCustomers] = useState(0)

  useEffect(() => {
    try {
      const records = JSON.parse(localStorage.getItem('erranders-customer-verification') || '[]') as Array<{ verificationStatus?: string }>
      setPendingCustomers(records.filter((record) => record.verificationStatus === 'Pending').length)
    } catch {
      setPendingCustomers(0)
    }
  }, [])

  const firstName = user?.name.split(' ')[0] || 'Administrator'

  return (
    <DashboardLayout
      title="Admin overview"
      description="Monitor and manage the Erranders platform."
    >
      <div className="space-y-8">

        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-2xl bg-[#102A56] p-6 text-white sm:p-8">
          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
                <ShieldCheck size={14} />
                Administration workspace
              </div>

              <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">
                Welcome back, {firstName}.
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100/80">
                Here's what's happening across the Erranders platform.
                Monitor activity, review submissions and manage operations.
              </p>
            </div>

            <Link
              to="/admin/users"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#102A56] transition hover:bg-blue-50"
            >
              Manage platform
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-36 h-64 w-64 rounded-full border-[30px] border-blue-400/10" />
        </section>

        {/* Demo notice */}
        <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
          <div className="mt-0.5 rounded-full bg-blue-100 p-1.5 text-blue-700">
            <Clock3 size={15} />
          </div>

          <p className="text-xs leading-5 text-blue-900">
            <span className="font-semibold">Demo administration panel.</span>{' '}
            All statistics, submissions and activity below are sample data.
            No real platform records are being managed.
          </p>
        </div>

        {/* Platform statistics */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Platform overview</h3>

            <p className="mt-1 text-sm text-[#858C83]">
              A snapshot of the platform's activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, change, icon: Icon }) => (
              <div
                key={label}
                className="rounded-xl border border-blue-100 bg-white p-5 transition hover:border-blue-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#737B73]">{label}</span>

                  <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                    <Icon size={20} />
                  </div>
                </div>

                <p className="mt-5 text-2xl font-semibold text-[#102A56]">
                  {value}
                </p>

                <p className="mt-1 text-xs text-blue-600">{change}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Verification centre */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Verification centre</h3>

            <p className="mt-1 text-sm text-[#858C83]">
              Three separate approval processes require your attention.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            {verificationQueues.map(
              ({ title, description, pending, icon: Icon, href }) => (
                <div
                  key={title}
                  className="rounded-xl border border-blue-100 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <Icon size={22} />
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {(title === 'Customer verification' ? pendingCustomers : pending)} pending
                    </span>
                  </div>

                  <h4 className="mt-5 font-semibold">{title}</h4>

                  <p className="mt-2 text-sm leading-5 text-[#858C83]">
                    {description}
                  </p>

                  <Link
                    to={href}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900"
                  >
                    Review submissions
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ),
            )}
          </div>
        </section>

        {/* Recent activity */}
        <section className="overflow-hidden rounded-xl border border-blue-100 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold">Recent platform activity</h3>

              <p className="mt-1 text-xs text-[#858C83]">
                A record of recent platform events.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
              Demo activity
            </span>
          </div>

          <div className="divide-y divide-blue-50">
            {recentActivity.map((activity) => (
              <div
                key={activity.title}
                className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-blue-50 p-2.5 text-blue-700">
                    <FileCheck size={18} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      {activity.title}
                    </h4>

                    <p className="mt-1 text-xs text-[#858C83]">
                      {activity.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-xs text-[#858C83]">
                    {activity.time}
                  </span>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    {activity.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Management shortcuts */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Platform management</h3>

            <p className="mt-1 text-sm text-[#858C83]">
              Access important administration areas.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {managementLinks.map(({ title, description, icon: Icon, href }) => (
              <Link
                key={title}
                to={href}
                className="group rounded-xl border border-blue-100 bg-white p-5 transition hover:border-blue-400 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-blue-400 transition group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>

                <h4 className="mt-5 text-sm font-semibold">{title}</h4>

                <p className="mt-2 text-xs leading-5 text-[#858C83]">
                  {description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom summary */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white p-3 text-blue-700">
              <Wallet size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-[#102A56]">
                Platform oversight
              </h3>

              <p className="mt-1 text-sm text-blue-800/70">
                Keep verification, user management and platform operations
                organised.
              </p>
            </div>
          </div>

          <Link
            to="/admin/settings"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#174EA6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103C82]"
          >
            Platform settings
            <ArrowRight size={16} />
          </Link>
        </section>

      </div>
    </DashboardLayout>
  )
}