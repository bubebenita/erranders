import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Eye,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Wallet,
} from 'lucide-react'

import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { formatNaira, getBusinesses, readList } from '../../lib/erranders-demo'

const quickActions = [
  {
    title: 'Add product or service',
    description: 'Expand your storefront catalogue.',
    icon: Plus,
    href: '/business/products',
  },
  {
    title: 'Manage storefront',
    description: 'Update your business information.',
    icon: Store,
    href: '/business/storefront',
  },
  {
    title: 'View orders',
    description: 'Manage customer orders and enquiries.',
    icon: ShoppingBag,
    href: '/business/orders',
  },
]

export default function BusinessDashboard() {
  const { user } = useAuth()

  const firstName = user?.name.split(' ')[0] || 'there'
  const businessRecord = getBusinesses().find((item) => item.ownerId === (user?.id || 'demo-business'))
  const verificationStatus = businessRecord?.reviewStatus || localStorage.getItem('erranders-demo-business-verification-status') || 'Not submitted'
  const isApproved = businessRecord?.verified === true || verificationStatus === 'Approved'
  const orders = readList<{ id: string; ownerId: string; customerName: string; item: string; amount: number; status: string; createdAt: string }>('erranders-demo-business-orders-v2').filter((item) => item.ownerId === (user?.id || 'demo-business'))
  const revenue = orders.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + item.amount, 0)
  const stats = [
    { label: 'Products & services', value: String(businessRecord?.products.length || 0), detail: 'Listings in your storefront', icon: Package },
    { label: 'Customer requests', value: String(orders.length), detail: 'Requests received', icon: ShoppingBag },
    { label: 'Completed revenue', value: formatNaira(revenue), detail: 'Completed demo orders', icon: Wallet },
  ]
  const recentOrders = orders.slice(0, 3).map((item) => ({ id: item.id, customer: item.customerName, item: item.item, date: new Date(item.createdAt).toLocaleDateString('en-NG'), amount: formatNaira(item.amount), status: item.status }))


  return (
    <DashboardLayout
      title="Business overview"
      description="Manage your business on Errandas."
    >
      <div className="space-y-8">

        {/* Welcome banner */}
        <section className="flex flex-col justify-between gap-5 rounded-[24px] bg-[#351B2B] p-6 text-white shadow-[0_20px_55px_rgba(53,27,43,0.14)] sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm text-white/70">Business workspace</p>

            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
              Welcome back, {firstName}.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
              Your business deserves to be discovered. Manage your
              storefront, connect with customers and grow your reach.
            </p>
          </div>

          <Link
            to="/business/storefront"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F28C45] px-5 py-3 text-sm font-semibold text-[#241820] transition hover:bg-[#F6A66E]"
          >
            Manage storefront
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* Demo notice */}
        <div className="flex items-start gap-3 rounded-lg border border-[#E8DCD2] bg-white px-4 py-3">
          <div className="mt-0.5 rounded-full bg-[#E8EBE2] p-1.5 text-[#351B2B]">
            <Store size={15} />
          </div>

          <p className="text-xs leading-5 text-[#74665F]">
            <span className="font-semibold text-[#241820]">
              Demo dashboard.
            </span>{' '}
            All products, orders and revenue figures are sample data.
            No real transactions are being processed.
          </p>
        </div>

        {/* Storefront status */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8DCD2] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#E8EBE2] p-3 text-[#351B2B]">
              <BadgeCheck size={23} />
            </div>

            <div>
              <h3 className="font-semibold">Storefront approval</h3>

              <p className="mt-1 text-sm text-[#83766E]">
                {isApproved
                  ? 'Your business has been approved for the marketplace.'
                  : verificationStatus === 'Pending'
                    ? 'Your business application is awaiting administrator review.'
                    : verificationStatus === 'Rejected'
                      ? 'Your application needs attention. Review the decision before resubmitting.'
                      : 'Submit your business details for review before your storefront goes public.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className={"w-fit rounded-full px-3 py-1.5 text-xs font-semibold " + (isApproved ? 'bg-green-50 text-green-700' : verificationStatus === 'Pending' ? 'bg-amber-50 text-amber-700' : verificationStatus === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-[#F5EEDB] text-[#92712F]')}>
              {isApproved ? 'Approved' : verificationStatus}
            </span>
            {!isApproved && (
              <Link to="/business/verification" className="text-sm font-semibold text-[#351B2B] hover:underline">
                {verificationStatus === 'Pending' ? 'View application' : 'Start verification'}
              </Link>
            )}
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Business performance</h3>

            <p className="mt-1 text-sm text-[#83766E]">
              An overview of your storefront activity.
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

                <p className="mt-5 text-2xl font-semibold">{value}</p>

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
              Manage your business more easily.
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

        {/* Recent orders */}
        <section className="overflow-hidden rounded-xl border border-[#E8DCD2] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E6DE] px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold">Recent orders</h3>

              <p className="mt-1 text-xs text-[#83766E]">
                Keep track of customer purchases.
              </p>
            </div>

            <Link
              to="/business/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#351B2B] hover:underline"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E6DE]">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div>
                  <h4 className="text-sm font-semibold">{order.item}</h4>

                  <p className="mt-1 text-xs text-[#83766E]">
                    {order.id} · {order.customer} · {order.date}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-sm font-semibold">{order.amount}</span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      order.status === 'Completed'
                        ? 'bg-[#E8EBE2] text-[#42634A]'
                        : order.status === 'Processing'
                          ? 'bg-[#E8EDF0] text-[#486774]'
                          : 'bg-[#F5EEDB] text-[#92712F]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Storefront preview */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8DCD2] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#E8EBE2] p-3 text-[#351B2B]">
              <Eye size={22} />
            </div>

            <div>
              <h3 className="font-semibold">Your storefront matters</h3>

              <p className="mt-1 text-sm text-[#83766E]">
                Keep your business details and catalogue up to date.
              </p>
            </div>
          </div>

          <Link
            to="/business/storefront"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#351B2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#241820]"
          >
            Edit storefront
            <ArrowRight size={16} />
          </Link>
        </section>

      </div>
    </DashboardLayout>
  )
}