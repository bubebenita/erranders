import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Eye,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { STORAGE, getTaskerTrust, readList, saveTaskerTrust, writeList } from '../../lib/erranders-demo'

type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected'

interface TaskerApplication {
  id: number
  name: string
  email: string
  department: string
  level: string
  studentId: string
  institution: string
  areas: string[]
  submitted: string
  status: ApplicationStatus
  userId?: string
  isVerifiedTasker?: boolean
  idPhotoDataUrl?: string
}

const initialApplications: TaskerApplication[] = [
  {
    id: 1,
    name: 'Amara Okafor',
    email: 'amara@example.com',
    department: 'Computer Engineering',
    level: '300 Level',
    studentId: 'FUTO/2023/12345',
    institution: 'Federal University of Technology, Owerri',
    areas: ['Eziobodo', 'Umuchima'],
    submitted: '24 Nov 2026',
    status: 'Pending',
  },
  {
    id: 2,
    name: 'Daniel Eze',
    email: 'daniel@example.com',
    department: 'Electrical Engineering',
    level: '400 Level',
    studentId: 'FUTO/2022/23456',
    institution: 'Federal University of Technology, Owerri',
    areas: ['NDDC Hostel', 'Inside School'],
    submitted: '22 Nov 2026',
    status: 'Pending',
  },
  {
    id: 3,
    name: 'Chisom Nwosu',
    email: 'chisom@example.com',
    department: 'Information Technology',
    level: '200 Level',
    studentId: 'FUTO/2024/34567',
    institution: 'Federal University of Technology, Owerri',
    areas: ['Tetfund Girls', 'Umuchima'],
    submitted: '20 Nov 2026',
    status: 'Approved',
  },
  {
    id: 4,
    name: 'Michael Obi',
    email: 'michael@example.com',
    department: 'Mechanical Engineering',
    level: '300 Level',
    studentId: 'FUTO/2023/45678',
    institution: 'Federal University of Technology, Owerri',
    areas: ['Eziobodo'],
    submitted: '18 Nov 2026',
    status: 'Rejected',
  },
]

const taskerApplicationKey = 'erranders-demo-tasker-application'

function getInitialApplications(): TaskerApplication[] {
  try {
    const saved = localStorage.getItem(taskerApplicationKey)
    const legacy = saved ? [JSON.parse(saved) as TaskerApplication] : []
    const submitted = readList<TaskerApplication>(STORAGE.taskerApplications)
    const applications = [...legacy, ...submitted]
    const unique = new Map(applications.map((item) => [item.id, item]))
    const demo = initialApplications.filter((item) => !Array.from(unique.values()).some((savedItem) => savedItem.id === item.id))
    return [...demo, ...Array.from(unique.values())].map((item) => ({ ...item, isVerifiedTasker: Boolean(item.userId && getTaskerTrust(item.userId).isVerifiedTasker) }))
  } catch {
    return initialApplications
  }
}

const statusStyles: Record<ApplicationStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  Approved: 'bg-green-50 text-green-700',
  Rejected: 'bg-red-50 text-red-700',
}

export default function TaskerVerification() {
  const [applications, setApplications] = useState(getInitialApplications)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedApplication, setSelectedApplication] =
    useState<TaskerApplication | null>(null)

  const toggleVerifiedBadge = (application: TaskerApplication) => {
    if (application.status !== 'Approved' || !application.userId) return
    const current = getTaskerTrust(application.userId)
    const next = { ...current, studentStatus: 'Approved' as const, isVerifiedTasker: !current.isVerifiedTasker, verifiedAt: !current.isVerifiedTasker ? new Date().toISOString() : undefined, verifiedBy: !current.isVerifiedTasker ? 'admin' : undefined, premiumPricingEnabled: !current.isVerifiedTasker }
    saveTaskerTrust(next)
    setApplications((items) => items.map((item) => item.id === application.id ? { ...item, isVerifiedTasker: next.isVerifiedTasker } : item))
    setSelectedApplication({ ...application, isVerifiedTasker: next.isVerifiedTasker })
  }

  const updateStatus = (
    id: number,
    status: ApplicationStatus,
  ) => {
    setApplications((current) =>
      current.map((application) =>
        application.id === id
          ? { ...application, status }
          : application,
      ),
    )

    try {
      const allApplications = readList<TaskerApplication>(STORAGE.taskerApplications)
      const selected = allApplications.find((item) => item.id === id)
      writeList(STORAGE.taskerApplications, allApplications.map((item) => item.id === id ? { ...item, status } : item))
      const saved = localStorage.getItem(taskerApplicationKey)
      if (saved) {
        const legacy = JSON.parse(saved) as TaskerApplication
        if (legacy.id === id) localStorage.setItem(taskerApplicationKey, JSON.stringify({ ...legacy, status }))
      }
      const target = selected || (saved ? JSON.parse(saved) as TaskerApplication : null)
      if (target?.userId) {
        const trust = getTaskerTrust(target.userId)
        saveTaskerTrust({ ...trust, studentStatus: status, ...(status === 'Rejected' ? { isVerifiedTasker: false, premiumPricingEnabled: false, premiumTaskFee: undefined } : {}) })
      }
    } catch {
      // Keep the current admin session usable if demo storage is unavailable.
    }

    setSelectedApplication(null)
  }

  const filteredApplications = applications.filter((application) => {
    const matchesFilter =
      activeFilter === 'All' || application.status === activeFilter

    const matchesSearch =
      application.name.toLowerCase().includes(search.toLowerCase()) ||
      application.studentId.toLowerCase().includes(search.toLowerCase()) ||
      application.department.toLowerCase().includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const counts = {
    All: applications.length,
    Pending: applications.filter((item) => item.status === 'Pending').length,
    Approved: applications.filter((item) => item.status === 'Approved').length,
    Rejected: applications.filter((item) => item.status === 'Rejected').length,
  }

  return (
    <DashboardLayout
      title="Tasker verification"
      description="Review student applications and manage tasker approval."
    >
      <div className="space-y-7">

        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#426FAE] hover:underline"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        {/* Demo notice */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <strong>Demo mode:</strong> These are sample applications.
          Sample applications are temporary. New tasker applications and their review decisions are saved in this browser for the demo; they are not written to a live database.
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total applications"
            value={counts.All}
            icon={<ShieldCheck size={20} />}
          />
          <StatCard
            label="Awaiting review"
            value={counts.Pending}
            icon={<Clock3 size={20} />}
          />
          <StatCard
            label="Verified taskers"
            value={applications.filter((item) => item.isVerifiedTasker).length}
            icon={<CheckCircle2 size={20} />}
          />
        </div>

        {/* Applications */}
        <section className="rounded-2xl border border-[#DCE5F2] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#102A56]">
                Tasker applications
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review and manage student verification requests.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                placeholder="Search applications..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#426FAE]"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {(['All', 'Pending', 'Approved', 'Rejected'] as const).map(
              (filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    activeFilter === filter
                      ? 'bg-[#102A56] text-white'
                      : 'bg-[#F1F5FA] text-gray-600 hover:bg-[#E3EAF4]'
                  }`}
                >
                  {filter} ({counts[filter]})
                </button>
              ),
            )}
          </div>

          {/* Application list */}
          <div className="mt-6 space-y-3">
            {filteredApplications.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7FC] px-5 py-10 text-center">
                <p className="font-medium text-gray-700">
                  No applications found.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try another search or filter.
                </p>
              </div>
            ) : (
              filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF0F8] font-bold text-[#315C91]">
                      {application.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#102A56]">
                        {application.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {application.department}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Submitted {application.submitted}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status]}`}
                        >
                          {application.status}
                        </span>

                        {application.isVerifiedTasker && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                            <ShieldCheck size={14} />
                            Verified Tasker
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedApplication(application)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE5F2] px-4 py-2.5 text-sm font-semibold text-[#315C91] transition hover:bg-[#F4F7FC]"
                  >
                    <Eye size={16} />
                    Review application
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Application details modal */}
        {selectedApplication && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedApplication(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="application-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="application-title"
                    className="text-xl font-bold text-[#102A56]"
                  >
                    Application details
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Review the applicant's submitted information.
                  </p>
                </div>

                <button
                  onClick={() => setSelectedApplication(null)}
                  aria-label="Close application details"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <Detail label="Full name" value={selectedApplication.name} />
                <Detail label="Student identity review" value={selectedApplication.status} />
                <Detail label="Special Verified Tasker badge" value={selectedApplication.isVerifiedTasker ? "Awarded by admin" : "Not awarded"} />
                {selectedApplication.userId && <Detail label="Customer-confirmed completed jobs" value={String(getTaskerTrust(selectedApplication.userId).completedJobs)} />}
                {selectedApplication.userId && <Detail label="Average customer rating" value={getTaskerTrust(selectedApplication.userId).averageRating ? getTaskerTrust(selectedApplication.userId).averageRating + " / 5" : "No ratings yet"} />}
                <Detail label="Email" value={selectedApplication.email} />
                <Detail
                  label="Institution"
                  value={selectedApplication.institution}
                />
                <Detail
                  label="Department"
                  value={selectedApplication.department}
                />
                <Detail label="Study level" value={selectedApplication.level} />
                <Detail
                  label="Student ID"
                  value={selectedApplication.studentId}
                />
                {selectedApplication.idPhotoDataUrl && <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Submitted student ID image</p><img src={selectedApplication.idPhotoDataUrl} alt="Student ID submitted for verification" className="mt-2 max-h-64 w-full rounded-xl border border-[#DCE5F2] object-contain object-left" /></div>}
                <Detail
                  label="Submission date"
                  value={selectedApplication.submitted}
                />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Service areas
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedApplication.areas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full bg-[#F1F5FA] px-3 py-1.5 text-xs font-medium text-[#315C91]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {selectedApplication.status === 'Pending' ? (
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() =>
                      updateStatus(selectedApplication.id, 'Approved')
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve application
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(selectedApplication.id, 'Rejected')
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
              ) : (
                <div className="mt-7 rounded-lg bg-[#F4F7FC] p-4 text-sm text-gray-600">
                  Student identity review: {selectedApplication.status}. This approval only confirms student eligibility; it does not automatically award the special trust badge.
                </div>
              )}

              {selectedApplication.status === 'Approved' && selectedApplication.userId && (
                <div className="mt-4 rounded-xl border border-[#DCE5F2] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#102A56]">Special Verified Tasker badge</p>
                      <p className="mt-1 text-xs leading-5 text-gray-500">Award this manually when you have personally reviewed their completed work, reliability and customer feedback. This badge is separate from student identity approval.</p>
                    </div>
                    <span className="rounded-full bg-[#EAF0F8] px-3 py-1 text-xs font-semibold text-[#315C91]">{selectedApplication.isVerifiedTasker ? 'Awarded' : 'Not awarded'}</span>
                  </div>
                  <button type="button" onClick={() => toggleVerifiedBadge(selectedApplication)} className="mt-4 w-full rounded-lg bg-[#102A56] px-4 py-3 text-sm font-semibold text-white">
                    {selectedApplication.isVerifiedTasker ? 'Remove Verified Tasker badge' : 'Mark as Verified Tasker'}
                  </button>
                  {selectedApplication.isVerifiedTasker && <p className="mt-2 text-xs text-green-700">Verified pricing eligibility is enabled for this tasker.</p>}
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
  icon: React.ReactNode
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-gray-100 pb-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-gray-800">{value}</p>
    </div>
  )
}