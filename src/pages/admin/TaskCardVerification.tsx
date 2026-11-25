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
import { getErrands, saveErrands, type ErrandRecord } from '../../lib/erranders-demo'

type Status = 'Pending' | 'Approved' | 'Rejected'

interface TaskCard {
  id: number
  title: string
  customer: string
  category: string
  description: string
  location: string
  destination: string
  proposedPrice: number
  submitted: string
  status: Status
  errandId?: string
}

const initialTasks: TaskCard[] = [
  {
    id: 1,
    title: 'Grocery shopping',
    customer: 'Amara Okafor',
    category: 'Shopping',
    description: 'Purchase groceries from the nearby market and deliver them to my hostel.',
    location: 'Eziobodo Market',
    destination: 'Hostel B',
    proposedPrice: 1500,
    submitted: '24 Nov 2026',
    status: 'Pending',
  },
  {
    id: 2,
    title: 'Laundry pickup',
    customer: 'Daniel Eze',
    category: 'Laundry',
    description: 'Pick up a bag of clothes and take it to the laundry service.',
    location: 'Tetfund Boys',
    destination: 'Umuchima',
    proposedPrice: 1200,
    submitted: '23 Nov 2026',
    status: 'Pending',
  },
  {
    id: 3,
    title: 'Food delivery',
    customer: 'Chisom Nwosu',
    category: 'Food',
    description: 'Pick up a food order from a restaurant and deliver it to my hostel.',
    location: 'Campus Gate',
    destination: 'NDDC Hostel',
    proposedPrice: 1000,
    submitted: '21 Nov 2026',
    status: 'Approved',
  },
  {
    id: 4,
    title: 'Document delivery',
    customer: 'Michael Obi',
    category: 'Delivery',
    description: 'Deliver an envelope containing my course registration documents.',
    location: 'Hostel A',
    destination: 'School Admin Block',
    proposedPrice: 800,
    submitted: '19 Nov 2026',
    status: 'Rejected',
  },
]

const statusStyles: Record<Status, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  Approved: 'bg-green-50 text-green-700',
  Rejected: 'bg-red-50 text-red-700',
}

export default function TaskCardVerification() {
  const [tasks, setTasks] = useState(() => {
    const submitted = getErrands().map((errand) => ({ id: Number(errand.id.replace(/\\D/g, '')) || Date.now(), errandId: errand.id, title: errand.title, customer: errand.customerName, category: errand.category, description: errand.description, location: errand.pickup, destination: errand.destination, proposedPrice: errand.price, submitted: new Date(errand.createdAt).toLocaleDateString('en-GB'), status: errand.moderationStatus as Status }))
    return [...submitted, ...initialTasks]
  })
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedTask, setSelectedTask] = useState<TaskCard | null>(null)

  const updateStatus = (id: number, status: Status) => {
    const selected = tasks.find((task) => task.id === id)
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task))
    if (selected?.errandId) {
      const next = getErrands().map((errand) => errand.id === selected.errandId ? { ...errand, moderationStatus: status, status: status === 'Approved' ? 'Open' as const : status === 'Rejected' ? 'Cancelled' as const : 'Pending review' as const } : errand)
      saveErrands(next)
    }
    setSelectedTask(null)
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      activeFilter === 'All' || task.status === activeFilter

    const query = search.toLowerCase()

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      task.customer.toLowerCase().includes(query) ||
      task.category.toLowerCase().includes(query) ||
      task.location.toLowerCase().includes(query)

    return matchesFilter && matchesSearch
  })

  const counts = {
    All: tasks.length,
    Pending: tasks.filter((task) => task.status === 'Pending').length,
    Approved: tasks.filter((task) => task.status === 'Approved').length,
    Rejected: tasks.filter((task) => task.status === 'Rejected').length,
  }

  return (
    <DashboardLayout
      title="Task card verification"
      description="Review errand listings before awarding verification badges."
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
          <strong>Demo mode:</strong> New customer submissions appear here for review. Approving a listing publishes it to eligible taskers; rejecting it keeps it off the opportunities board.
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total task cards"
            value={counts.All}
            icon={<ShieldCheck size={20} />}
          />
          <StatCard
            label="Awaiting review"
            value={counts.Pending}
            icon={<Clock3 size={20} />}
          />
          <StatCard
            label="Verified task cards"
            value={counts.Approved}
            icon={<CheckCircle2 size={20} />}
          />
        </div>

        <section className="rounded-2xl border border-[#DCE5F2] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#102A56]">
                Errand submissions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Inspect each listing for completeness and safety.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                placeholder="Search task cards..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#426FAE]"
              />
            </div>
          </div>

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

          <div className="mt-6 space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7FC] px-5 py-10 text-center">
                <p className="font-medium text-gray-700">
                  No task cards found.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try another search or filter.
                </p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-[#102A56]">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {task.customer} · {task.category}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Submitted {task.submitted}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[task.status]}`}
                      >
                        {task.status}
                      </span>

                      {task.status === 'Approved' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                          <ShieldCheck size={14} />
                          Verified Task Card
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE5F2] px-4 py-2.5 text-sm font-semibold text-[#315C91] transition hover:bg-[#F4F7FC]"
                  >
                    <Eye size={16} />
                    Review task
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {selectedTask && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedTask(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="task-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="task-title"
                    className="text-xl font-bold text-[#102A56]"
                  >
                    Task card details
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Inspect the listing before making a decision.
                  </p>
                </div>

                <button
                  onClick={() => setSelectedTask(null)}
                  aria-label="Close task details"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <Detail label="Task title" value={selectedTask.title} />
                <Detail label="Customer" value={selectedTask.customer} />
                <Detail label="Category" value={selectedTask.category} />
                <Detail
                  label="Description"
                  value={selectedTask.description}
                />
                <Detail
                  label="Pickup location"
                  value={selectedTask.location}
                />
                <Detail
                  label="Destination"
                  value={selectedTask.destination}
                />
                <Detail
                  label="Proposed price"
                  value={`₦${selectedTask.proposedPrice.toLocaleString('en-NG')}`}
                />
                <Detail
                  label="Submission date"
                  value={selectedTask.submitted}
                />
              </div>

              {selectedTask.status === 'Pending' ? (
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() =>
                      updateStatus(selectedTask.id, 'Approved')
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve task card
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(selectedTask.id, 'Rejected')
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
              ) : (
                <div className="mt-7 rounded-lg bg-[#F4F7FC] p-4 text-sm text-gray-600">
                  This task card has already been {selectedTask.status.toLowerCase()}.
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