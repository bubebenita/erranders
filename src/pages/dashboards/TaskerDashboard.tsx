import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react'

import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { STORAGE, formatNaira, getErrands, getTaskerTrust, readList, type TaskerServiceBooking } from '../../lib/erranders-demo'
export default function TaskerDashboard() {
  const { user } = useAuth()

  const firstName = user?.name.split(' ')[0] || 'there'
  const trust = getTaskerTrust(user?.id || 'demo-tasker')
  const verificationStatus = trust.studentStatus !== 'Pending' ? trust.studentStatus : localStorage.getItem('erranders-demo-tasker-verification-status') || 'Not submitted'
  const isStudentApproved = verificationStatus === 'Approved'
  const isVerified = trust.isVerifiedTasker
  const taskerErrands = getErrands().filter((item) => item.assignedTaskerId === user?.id)
  const serviceBookings = readList<TaskerServiceBooking>(STORAGE.serviceBookings).filter((item) => item.taskerId === user?.id)
  const activeCount = taskerErrands.filter((item) => item.status === 'Assigned' || item.status === 'In progress' || item.status === 'Awaiting confirmation').length + serviceBookings.filter((item) => ['Accepted', 'In progress', 'Awaiting confirmation'].includes(item.status)).length
  const earned = taskerErrands.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + (item.agreedPrice ?? item.price), 0) + serviceBookings.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + (item.agreedPrice ?? item.proposedPrice), 0)
  const stats = [
    { label: 'Active jobs', value: String(activeCount).padStart(2, '0'), detail: 'Accepted jobs in progress', icon: BriefcaseBusiness },
    { label: 'Completed jobs', value: String(trust.completedJobs).padStart(2, '0'), detail: 'Customer-confirmed deliveries', icon: CheckCircle2 },
    { label: 'Total earnings', value: formatNaira(earned), detail: 'Demo completed task fees', icon: Wallet },
  ]
  const opportunities = getErrands().filter((item) => item.status === 'Open' && item.moderationStatus === 'Approved' && (!trust.serviceAreas.length || trust.serviceAreas.includes(item.serviceArea))).slice(0, 3).map((item) => ({ id: item.id, title: item.title, location: item.serviceArea, budget: formatNaira(item.price), category: item.category }))
  const recentJobs = taskerErrands.slice(0, 3).map((item) => ({ title: item.title, date: new Date(item.createdAt).toLocaleDateString('en-NG'), amount: formatNaira(item.agreedPrice ?? item.price), status: item.status === 'Completed' ? 'Completed' : 'In progress' }))


  return (
    <DashboardLayout
      title="Tasker overview"
      description="Manage your jobs and discover opportunities."
    >
      <div className="space-y-8">

        {/* Welcome banner */}
        <section className="flex flex-col justify-between gap-5 rounded-[24px] bg-[#351B2B] p-6 text-white shadow-[0_20px_55px_rgba(53,27,43,0.14)] sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm text-white/70">Tasker workspace</p>

            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
              Welcome back, {firstName}.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
              Discover nearby errands, manage your jobs and grow your
              earnings with Errandas.
            </p>
          </div>

          <Link
            to="/tasker/opportunities"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F28C45] px-5 py-3 text-sm font-semibold text-[#241820] transition hover:bg-[#F6A66E]"
          >
            Find opportunities
            <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* Demo notice */}
        <div className="flex items-start gap-3 rounded-lg border border-[#E8DCD2] bg-white px-4 py-3">
          <div className="mt-0.5 rounded-full bg-[#E8EBE2] p-1.5 text-[#351B2B]">
            <BriefcaseBusiness size={15} />
          </div>

          <p className="text-xs leading-5 text-[#74665F]">
            <span className="font-semibold text-[#241820]">
              Demo dashboard.
            </span>{' '}
            Statistics and job listings are sample data. No real earnings
            or job assignments are being processed.
          </p>
        </div>

        {/* Verification status */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8DCD2] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#E8EBE2] p-3 text-[#351B2B]">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h3 className="font-semibold">Tasker verification</h3>

              <p className="mt-1 text-sm text-[#83766E]">
                {isVerified
                  ? 'Your special Verified Tasker badge is active. Customers can identify you as a trusted tasker.'
                  : isStudentApproved
                    ? 'Your student identity is approved. You can apply for errands; the special trust badge is awarded separately.'
                    : verificationStatus === 'Pending'
                    ? 'Your student details are awaiting administrator review.'
                    : verificationStatus === 'Rejected'
                      ? 'Your application needs attention. Review the decision before reapplying.'
                      : 'Submit your student details and get approved before accepting errands.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className={"w-fit rounded-full px-3 py-1.5 text-xs font-semibold " + (isVerified ? 'bg-[#EAF0F8] text-[#315C91]' : verificationStatus === 'Pending' ? 'bg-amber-50 text-amber-700' : verificationStatus === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-[#F5EEDB] text-[#92712F]')}>
              {isVerified ? 'Verified Tasker' : verificationStatus === 'Approved' ? 'Student approved' : verificationStatus}
            </span>
            {isVerified && <span className="rounded-full border border-[#DCE5F2] bg-[#EAF0F8] px-3 py-1.5 text-xs font-semibold text-[#315C91]">Special trust badge · premium pricing eligible</span>}
            {!isStudentApproved && (
              <Link to="/tasker/verification" className="text-sm font-semibold text-[#351B2B] hover:underline">
                {verificationStatus === 'Pending' ? 'View application' : 'Start verification'}
              </Link>
            )}
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Your performance</h3>

            <p className="mt-1 text-sm text-[#83766E]">
              Your tasker activity at a glance.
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

        {/* Opportunities */}
        <section className="overflow-hidden rounded-xl border border-[#E8DCD2] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E6DE] px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold">Available opportunities</h3>

              <p className="mt-1 text-xs text-[#83766E]">
                Errands you may be interested in.
              </p>
            </div>

            <Link
              to="/tasker/opportunities"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#351B2B] hover:underline"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E6DE]">
            {opportunities.map((opportunity) => (
              <div
                key={opportunity.id}
                className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold">
                      {opportunity.title}
                    </h4>

                    <span className="rounded-full bg-[#F7F1E8] px-2.5 py-1 text-[11px] text-[#74665F]">
                      {opportunity.category}
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-1 text-xs text-[#83766E]">
                    <MapPin size={13} />
                    {opportunity.location}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-sm font-semibold">
                    {opportunity.budget}
                  </span>

                  <Link
                    to="/tasker/opportunities"
                    className="rounded-lg border border-[#E8DCD2] px-4 py-2 text-xs font-semibold text-[#351B2B] transition hover:bg-[#E8EBE2]"
                  >
                    View errand
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent jobs */}
        <section className="rounded-xl border border-[#E8DCD2] bg-white">
          <div className="flex items-center justify-between border-b border-[#F0E6DE] px-5 py-5 sm:px-6">
            <div>
              <h3 className="font-semibold">Recent jobs</h3>

              <p className="mt-1 text-xs text-[#83766E]">
                Your latest task activity.
              </p>
            </div>

            <Link
              to="/tasker/jobs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#351B2B] hover:underline"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E6DE]">
            {recentJobs.map((job) => (
              <div
                key={job.title}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6"
              >
                <div>
                  <h4 className="text-sm font-semibold">{job.title}</h4>
                  <p className="mt-1 text-xs text-[#83766E]">{job.date}</p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold">{job.amount}</span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      job.status === 'Completed'
                        ? 'bg-[#E8EBE2] text-[#42634A]'
                        : 'bg-[#F5EEDB] text-[#92712F]'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom action */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8DCD2] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="font-semibold">Ready for your next job?</h3>

            <p className="mt-1 text-sm text-[#83766E]">
              Explore more errands around your selected locations.
            </p>
          </div>

          <Link
            to="/tasker/opportunities"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#351B2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#241820]"
          >
            Browse errands
            <Search size={16} />
          </Link>
        </section>

      </div>
    </DashboardLayout>
  )
}