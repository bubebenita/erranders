import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Search,
  Users,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import DashboardLayout from '../../components/dashboard/DashboardLayout'


type UserRole = 'Customer' | 'Tasker' | 'Business' | 'Admin'
type AccountStatus = 'Active' | 'Suspended'

interface PlatformUser {
  id: number
  name: string
  email: string
  role: UserRole
  status: AccountStatus
  joined: string
  location: string
  phone: string
}

const initialUsers: PlatformUser[] = [
  {
    id: 1,
    name: 'Amara Okafor',
    email: 'amara@example.com',
    role: 'Customer',
    status: 'Active',
    joined: '12 Oct 2026',
    location: 'Eziobodo',
    phone: '08012345678',
  },
  {
    id: 2,
    name: 'Daniel Eze',
    email: 'daniel@example.com',
    role: 'Tasker',
    status: 'Active',
    joined: '15 Oct 2026',
    location: 'Umuchima',
    phone: '08023456789',
  },
  {
    id: 3,
    name: 'Chisom Nwosu',
    email: 'chisom@example.com',
    role: 'Business',
    status: 'Active',
    joined: '18 Oct 2026',
    location: 'Owerri',
    phone: '08034567890',
  },
  {
    id: 4,
    name: 'Michael Obi',
    email: 'michael@example.com',
    role: 'Customer',
    status: 'Suspended',
    joined: '20 Oct 2026',
    location: 'NDDC Hostel',
    phone: '08045678901',
  },
  {
    id: 5,
    name: 'Adaobi Eze',
    email: 'adaobi@example.com',
    role: 'Tasker',
    status: 'Active',
    joined: '25 Oct 2026',
    location: 'Tetfund Girls',
    phone: '08056789012',
  },
  {
    id: 6,
    name: 'Emeka James',
    email: 'emeka@example.com',
    role: 'Business',
    status: 'Suspended',
    joined: '28 Oct 2026',
    location: 'Eziobodo',
    phone: '08067890123',
  },
  {
    id: 7,
    name: 'Admin Account',
    email: 'admin@erranders.demo',
    role: 'Admin',
    status: 'Active',
    joined: '01 Oct 2026',
    location: 'Platform',
    phone: 'Not provided',
  },
]

const roleStyles: Record<UserRole, string> = {
  Customer: 'bg-purple-50 text-purple-700',
  Tasker: 'bg-blue-50 text-blue-700',
  Business: 'bg-orange-50 text-orange-700',
  Admin: 'bg-indigo-50 text-indigo-700',
}

export default function UserManagement() {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedUser, setSelectedUser] =
    useState<PlatformUser | null>(null)

  const updateStatus = (id: number, status: AccountStatus) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === id ? { ...user, status } : user,
      ),
    )

    setSelectedUser(null)
  }

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase()

    const matchesSearch =
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.location.toLowerCase().includes(query)

    const matchesRole =
      roleFilter === 'All' || user.role === roleFilter

    const matchesStatus =
      statusFilter === 'All' || user.status === statusFilter

    return matchesSearch && matchesRole && matchesStatus
  })

  const counts = {
    total: users.length,
    active: users.filter((user) => user.status === 'Active').length,
    suspended: users.filter((user) => user.status === 'Suspended').length,
  }

  return (
    <DashboardLayout
      title="User management"
      description="Manage registered accounts across the Erranders platform."
    >
      <div className="space-y-7">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#426FAE] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <strong>Demo mode:</strong> These are sample user accounts.
          Account status changes are temporary and reset when the page refreshes.
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total users"
            value={counts.total}
            icon={<Users size={20} />}
          />

          <StatCard
            label="Active accounts"
            value={counts.active}
            icon={<CheckCircle2 size={20} />}
          />

          <StatCard
            label="Suspended accounts"
            value={counts.suspended}
            icon={<XCircle size={20} />}
          />
        </div>

        {/* User table */}
        <section className="rounded-2xl border border-[#DCE5F2] bg-white p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#102A56]">
              Registered users
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Search, inspect and manage platform accounts.
            </p>
          </div>

          {/* Search and filters */}
          <div className="mt-6 grid gap-3 lg:grid-cols-3">
            <div className="relative lg:col-span-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                placeholder="Search name, email or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#426FAE]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#426FAE]"
              aria-label="Filter by user role"
            >
              <option value="All">All roles</option>
              <option value="Customer">Customers</option>
              <option value="Tasker">Taskers</option>
              <option value="Business">Business owners</option>
              <option value="Admin">Administrators</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#426FAE]"
              aria-label="Filter by account status"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          {/* Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-4 py-4 font-semibold">User</th>
                  <th className="px-4 py-4 font-semibold">Role</th>
                  <th className="px-4 py-4 font-semibold">Location</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      No users found. Try changing your search or filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-50 transition hover:bg-[#F8FAFD]"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF0F8] text-sm font-bold text-[#426FAE]">
                            {user.name
                              .split(' ')
                              .map((part) => part[0])
                              .join('')
                              .slice(0, 2)}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#102A56]">
                              {user.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${roleStyles[user.role]}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {user.location}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            user.status === 'Active'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#DCE5F2] px-3 py-2 text-xs font-semibold text-[#315C91] hover:bg-[#F4F7FC]"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        </section>

        {/* User details modal */}
        {selectedUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedUser(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="user-details-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="user-details-title"
                    className="text-xl font-bold text-[#102A56]"
                  >
                    User profile
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Account information and management.
                  </p>
                </div>

                <button
                  onClick={() => setSelectedUser(null)}
                  aria-label="Close user profile"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-4 rounded-xl bg-[#F4F7FC] p-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DCE8F7] text-lg font-bold text-[#315C91]">
                  {selectedUser.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
                </div>

                <div>
                  <h3 className="font-bold text-[#102A56]">
                    {selectedUser.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {selectedUser.email}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${roleStyles[selectedUser.role]}`}
                  >
                    {selectedUser.role}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <Detail label="Email address" value={selectedUser.email} />
                <Detail label="Phone number" value={selectedUser.phone} />
                <Detail label="Account role" value={selectedUser.role} />
                <Detail label="Location" value={selectedUser.location} />
                <Detail label="Date joined" value={selectedUser.joined} />
                <Detail label="Account status" value={selectedUser.status} />
              </div>

              {selectedUser.role === 'Admin' ? (
                <div className="mt-7 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Administrator accounts cannot be suspended from this demo
                  interface.
                </div>
              ) : (
                <div className="mt-7">
                  {selectedUser.status === 'Active' ? (
                    <button
                      onClick={() =>
                        updateStatus(selectedUser.id, 'Suspended')
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      <XCircle size={17} />
                      Suspend account
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        updateStatus(selectedUser.id, 'Active')
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                    >
                      <CheckCircle2 size={17} />
                      Reactivate account
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

function StatCard({
  label,
  value,
  icon,

}: {
  label: string
  value: number
   icon: ReactNode
}) {
  return (
    <div className="rounded-xl border border-[#DCE5F2] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>

        <span className="rounded-lg bg-[#EAF0F8] p-2 text-[#426FAE]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#102A56]">{value}</p>
    </div>
  )
}

function Detail({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="border-b border-gray-100 pb-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-800">{value}</p>
    </div>
  )
}