import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock3, Search, ShieldCheck, Users, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'

type VerificationStatus = 'Pending' | 'Approved' | 'Rejected'

interface CustomerApplication {
  id: string
  name: string
  email: string
  role: 'customer' | 'tasker' | 'business' | 'admin'
  roles?: string[]
  registeredAt: string
  verificationStatus: VerificationStatus
}

const STORAGE_KEY = 'erranders-customer-verification'

function readApplications(): CustomerApplication[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((item) =>
      item && typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.email === 'string' &&
      item.verificationStatus
    ) as CustomerApplication[] : []
  } catch {
    return []
  }
}

export default function CustomerVerification() {
  const [applications, setApplications] = useState<CustomerApplication[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | VerificationStatus>('Pending')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    setApplications(readApplications())
  }, [])

  const updateStatus = (id: string, status: VerificationStatus) => {
    const updated = applications.map((application) =>
      application.id === id ? { ...application, verificationStatus: status } : application,
    )
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      setApplications(updated)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()
    return applications.filter((application) => {
      const matchesStatus = filter === 'All' || application.verificationStatus === filter
      const matchesSearch = application.name.toLowerCase().includes(query) || application.email.toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })
  }, [applications, filter, search])

  const pendingCount = applications.filter((item) => item.verificationStatus === 'Pending').length
  const approvedCount = applications.filter((item) => item.verificationStatus === 'Approved').length
  const rejectedCount = applications.filter((item) => item.verificationStatus === 'Rejected').length

  return (
    <DashboardLayout title="Customer verification" description="Review newly registered customer accounts and record their approval status.">
      <div className="space-y-7">
        <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-[#426FAE] hover:underline">
          <span aria-hidden="true">←</span> Back to dashboard
        </Link>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
          <strong>Demo mode:</strong> New customer registrations appear here and review decisions are saved in this browser only. This is an account approval queue, not identity verification or KYC.
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Awaiting review" value={pendingCount} icon={<Clock3 size={20} />} />
          <StatCard label="Approved customers" value={approvedCount} icon={<CheckCircle2 size={20} />} />
          <StatCard label="Rejected applications" value={rejectedCount} icon={<XCircle size={20} />} />
        </div>

        <section className="rounded-2xl border border-[#DCE5F2] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#102A56]">New customer registrations</h2>
              <p className="mt-1 text-sm text-gray-500">Approve or reject customer accounts submitted through sign-up.</p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="search" placeholder="Search name or email..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#426FAE]" />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {(['Pending', 'Approved', 'Rejected', 'All'] as const).map((status) => {
              const count = status === 'All' ? applications.length : applications.filter((item) => item.verificationStatus === status).length
              return (
                <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={`rounded-lg px-4 py-2 text-sm font-medium transition ${filter === status ? 'bg-[#102A56] text-white' : 'bg-[#F1F5FA] text-gray-600 hover:bg-[#E3EAF4]'}`}>
                  {status} ({count})
                </button>
              )
            })}
          </div>

          <div className="mt-6 space-y-3">
            {filteredApplications.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7FC] px-5 py-12 text-center">
                <Users size={26} className="mx-auto text-[#7890AE]" />
                <p className="mt-3 font-medium text-gray-700">No customer registrations found.</p>
                <p className="mt-1 text-sm text-gray-500">New customer sign-ups will appear here automatically in this browser.</p>
              </div>
            ) : filteredApplications.map((application) => (
              <article key={application.id} className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF0F8] font-bold text-[#315C91]">
                    {application.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#102A56]">{application.name}</h3>
                    <p className="mt-1 break-all text-sm text-gray-500">{application.email}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      Registered {Number.isNaN(Date.parse(application.registeredAt)) ? 'recently' : new Date(application.registeredAt).toLocaleString()}
                    </p>
                    {application.roles && application.roles.length > 1 && (
                      <p className="mt-1 text-xs text-gray-500">Additional workspace access: {application.roles.filter((role) => role !== 'customer').join(', ') || 'None'}</p>
                    )}
                    <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${application.verificationStatus === 'Approved' ? 'bg-green-50 text-green-700' : application.verificationStatus === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {application.verificationStatus}
                    </span>
                  </div>
                </div>

                {application.verificationStatus === 'Pending' ? (
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={() => updateStatus(application.id, 'Approved')} className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                      <CheckCircle2 size={16} /> Approve
                    </button>
                    <button type="button" onClick={() => updateStatus(application.id, 'Rejected')} className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100">
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                    <ShieldCheck size={16} /> Review recorded
                    <button type="button" onClick={() => updateStatus(application.id, 'Pending')} className="ml-2 underline underline-offset-2 hover:text-[#315C91]">Reopen</button>
                  </div>
                )}
              </article>
            ))}
          </div>

          {storageError && <p role="alert" className="mt-4 text-sm text-red-600">Could not save this review in browser storage. Please try again.</p>}
        </section>
      </div>
    </DashboardLayout>
  )
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[#DCE5F2] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <span className="rounded-lg bg-[#EAF0F8] p-2 text-[#426FAE]">{icon}</span>
      </div>
      <p className="mt-4 text-3xl font-bold text-[#102A56]">{value}</p>
    </div>
  )
}
