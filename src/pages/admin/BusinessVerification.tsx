import { useState } from 'react'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { STORAGE, getBusinesses, readList, saveBusinesses, writeList } from '../../lib/erranders-demo'

type Status = 'Pending' | 'Approved' | 'Rejected' | 'Needs information' | 'Appeal pending'
type BusinessType = 'Product Vendor' | 'Service Provider' | 'Hybrid'

interface BusinessReviewEvent { action: string; note: string; actor: string; at: string }

interface Business {
  reviewNote?: string
  appealNote?: string
  reviewHistory?: BusinessReviewEvent[]
  id: number
  userId?: string
  name: string
  owner: string
  ownerLegalName?: string
  email: string
  phone?: string
  registrationType?: string
  registrationNumber?: string
  identityDocumentType?: string
  identityDocumentDataUrl?: string
  businessEvidenceDataUrl?: string
  addressProofDataUrl?: string
  declarationsConfirmed?: boolean
  guarantorFullName?: string
  guarantorPhone?: string
  guarantorAddress?: string
  guarantorRelationship?: string
  guarantorIdentityType?: string
  guarantorIdentityDataUrl?: string
  guarantorConsentConfirmed?: boolean
  type: BusinessType
  description: string
  location: string
  coverage: string[]
  submitted: string
  status: Status
  featured?: boolean
  promotionRequested?: boolean
}

const initialBusinesses: Business[] = [
  {
    id: 1,
    name: 'Campus Bites',
    owner: 'Amara Okafor',
    email: 'amara@campusbites.demo',
    type: 'Product Vendor',
    description: 'A campus food business offering affordable meals and snacks.',
    location: 'Eziobodo',
    coverage: ['Eziobodo', 'Umuchima', 'NDDC Hostel'],
    submitted: '24 Nov 2026',
    status: 'Pending',
  },
  {
    id: 2,
    name: 'The Beauty Edit',
    owner: 'Chisom Nwosu',
    email: 'chisom@beautyedit.demo',
    type: 'Product Vendor',
    description: 'Skincare, makeup and beauty essentials.',
    location: 'Owerri',
    coverage: ['Owerri', 'FUTO'],
    submitted: '22 Nov 2026',
    status: 'Pending',
  },
  {
    id: 3,
    name: 'Glow Studio',
    owner: 'Adaobi Eze',
    email: 'adaobi@glowstudio.demo',
    type: 'Service Provider',
    description: 'Nail care, makeup and beauty appointments.',
    location: 'Umuchima',
    coverage: ['Umuchima', 'Eziobodo'],
    submitted: '20 Nov 2026',
    status: 'Approved',
  },
  {
    id: 4,
    name: 'Fresh Finds',
    owner: 'Daniel Obi',
    email: 'daniel@freshfinds.demo',
    type: 'Hybrid',
    description: 'Groceries, household products and local delivery services.',
    location: 'Eziobodo',
    coverage: ['Eziobodo', 'FUTO'],
    submitted: '18 Nov 2026',
    status: 'Rejected',
  },
]

const businessApplicationKey = 'erranders-demo-business-application'
const businessVerificationStatusKey = 'erranders-demo-business-verification-status'

function getInitialBusinesses(): Business[] {
  try {
    const saved = localStorage.getItem(businessApplicationKey)
    const legacy = saved ? [JSON.parse(saved) as Business] : []
    const submitted = readList<Business>(STORAGE.businessApplications)
    const unique = new Map([...legacy, ...submitted].map((item) => [item.id, item]))
    const demo = initialBusinesses.filter((item) => !Array.from(unique.values()).some((savedItem) => savedItem.id === item.id))
    return [...demo, ...Array.from(unique.values())].map((item) => ({ ...item, featured: item.userId ? getBusinesses().find((record) => record.ownerId === item.userId)?.featured || false : false, promotionRequested: item.userId ? getBusinesses().find((record) => record.ownerId === item.userId)?.promotionRequested || false : false }))
  } catch {
    return initialBusinesses
  }
}

const statusStyles: Record<Status, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  Approved: 'bg-green-50 text-green-700',
  Rejected: 'bg-red-50 text-red-700',
  'Needs information': 'bg-orange-50 text-orange-700',
  'Appeal pending': 'bg-purple-50 text-purple-700',
}

export default function BusinessVerification() {
  const [businesses, setBusinesses] = useState(getInitialBusinesses)
  const [activeFilter, setActiveFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedBusiness, setSelectedBusiness] =
    useState<Business | null>(null)
  const [reviewChecks, setReviewChecks] = useState<string[]>([])
  const [reviewNote, setReviewNote] = useState('')

  const toggleFeatured = (business: Business) => {
    if (!business.userId || business.status !== 'Approved') return
    const records = getBusinesses()
    const current = records.find((item) => item.ownerId === business.userId)
    if (!current) return
    const nextFeatured = !current.featured
    saveBusinesses(records.map((item) => item.ownerId === business.userId ? { ...item, featured: nextFeatured, promotionRequested: false } : item))
    setBusinesses((items) => items.map((item) => item.id === business.id ? { ...item, featured: nextFeatured, promotionRequested: false } : item))
    setSelectedBusiness({ ...business, featured: nextFeatured, promotionRequested: false })
  }

  const updateStatus = (id: number, status: Status, note = '') => {
    const now = new Date().toISOString()
    let updatedApplication: Business | undefined
    try {
      const applications = readList<Business>(STORAGE.businessApplications)
      const current = applications.find((item) => item.id === id)
      if (current) {
        updatedApplication = {
          ...current,
          status,
          reviewNote: note || current.reviewNote,
          reviewHistory: [...(current.reviewHistory || []), {
            action: status === 'Approved' ? 'Approved' : status === 'Rejected' ? 'Rejected' : status === 'Needs information' ? 'More information requested' : status === 'Appeal pending' ? 'Appeal received for review' : 'Status updated',
            note: note || (status === 'Approved' ? 'Application approved.' : 'Application status updated.'),
            actor: 'Erranders admin',
            at: now,
          }],
        }
        writeList(STORAGE.businessApplications, applications.map((item) => item.id === id ? updatedApplication! : item))
        const saved = localStorage.getItem(businessApplicationKey)
        if (saved) {
          const legacy = JSON.parse(saved) as Business
          if (legacy.id === id) localStorage.setItem(businessApplicationKey, JSON.stringify(updatedApplication))
        }
        if (current.userId) {
          localStorage.setItem(businessVerificationStatusKey, status)
          const records = getBusinesses()
          saveBusinesses(records.map((record) => record.ownerId === current.userId ? {
            ...record,
            reviewStatus: status === 'Approved' ? 'Approved' : status === 'Rejected' ? 'Rejected' : 'Pending',
            verified: status === 'Approved',
            featured: status === 'Rejected' || status === 'Needs information' ? false : record.featured,
            promotionRequested: status === 'Rejected' || status === 'Needs information' ? false : record.promotionRequested,
          } : record))
        }
      }
    } catch {
      // Keep the current admin session usable if demo storage is unavailable.
    }
    setBusinesses((items) => items.map((business) => business.id === id ? { ...business, status, reviewNote: note || business.reviewNote, reviewHistory: updatedApplication?.reviewHistory || business.reviewHistory } : business))
    setSelectedBusiness(null)
    setReviewNote('')
    setReviewChecks([])
  }

  const filteredBusinesses = businesses.filter((business) => {
    const matchesFilter =
      activeFilter === 'All' || business.status === activeFilter

    const query = search.toLowerCase()

    const matchesSearch =
      business.name.toLowerCase().includes(query) ||
      business.owner.toLowerCase().includes(query) ||
      business.type.toLowerCase().includes(query) ||
      business.location.toLowerCase().includes(query)

    return matchesFilter && matchesSearch
  })

  const counts = {
    All: businesses.length,
    Pending: businesses.filter((item) => item.status === 'Pending').length,
    Approved: businesses.filter((item) => item.status === 'Approved').length,
    Rejected: businesses.filter((item) => item.status === 'Rejected').length,
    'Needs information': businesses.filter((item) => item.status === 'Needs information').length,
    'Appeal pending': businesses.filter((item) => item.status === 'Appeal pending').length,
  }

  return (
    <DashboardLayout
      title="Business verification"
      description="Review businesses applying to join the Erranders marketplace."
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
          <strong>Demo mode:</strong> New business applications are reviewed here. Approval publishes the business storefront and awards its Verified Business status.
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total applications"
            value={counts.All}
            icon={<Building2 size={20} />}
          />
          <StatCard
            label="Awaiting review"
            value={counts.Pending}
            icon={<Clock3 size={20} />}
          />
          <StatCard
            label="Approved businesses"
            value={counts.Approved}
            icon={<CheckCircle2 size={20} />}
          />
        </div>

        <section className="rounded-2xl border border-[#DCE5F2] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#102A56]">
                Business applications
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Inspect business information before approving storefront access.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                placeholder="Search businesses..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#426FAE]"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {(['All', 'Pending', 'Needs information', 'Appeal pending', 'Approved', 'Rejected'] as const).map(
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
            {filteredBusinesses.length === 0 ? (
              <div className="rounded-xl bg-[#F4F7FC] px-5 py-10 text-center">
                <p className="font-medium text-gray-700">
                  No businesses found.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try another search or filter.
                </p>
              </div>
            ) : (
              filteredBusinesses.map((business) => (
                <div
                  key={business.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0F8] text-[#426FAE]">
                      <Building2 size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#102A56]">
                        {business.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {business.type} · {business.location}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Owner: {business.owner} · {business.submitted}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[business.status]}`}
                        >
                          {business.status}
                        </span>

                        {business.status === 'Approved' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                            <ShieldCheck size={14} />
                            Verified Business
                          </span>
                        )}
                        {business.featured && <span className="rounded-full bg-[#EAF0F8] px-2.5 py-1 text-[11px] font-semibold text-[#315C91]">Featured promotion</span>}
                        {business.promotionRequested && !business.featured && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">Promotion requested</span>}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => { setSelectedBusiness(business); setReviewChecks([]); setReviewNote(business.reviewNote || '') }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE5F2] px-4 py-2.5 text-sm font-semibold text-[#315C91] transition hover:bg-[#F4F7FC]"
                  >
                    <Eye size={16} />
                    Review business
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {selectedBusiness && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedBusiness(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="business-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="business-title"
                    className="text-xl font-bold text-[#102A56]"
                  >
                    Business application
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Review the submitted business information.
                  </p>
                </div>

                <button
                  onClick={() => setSelectedBusiness(null)}
                  aria-label="Close business details"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <XCircle size={21} />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {selectedBusiness.reviewNote && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-900">Latest admin note</p><p className="mt-1 whitespace-pre-wrap text-sm text-amber-800">{selectedBusiness.reviewNote}</p></div>}
                {selectedBusiness.appealNote && <div className="rounded-xl border border-purple-200 bg-purple-50 p-3"><p className="text-xs font-semibold text-purple-900">Owner appeal</p><p className="mt-1 whitespace-pre-wrap text-sm text-purple-800">{selectedBusiness.appealNote}</p></div>}
                <Detail label="Business name" value={selectedBusiness.name} />
                <Detail label="Account name" value={selectedBusiness.owner} />
                <Detail label="Owner's legal name" value={selectedBusiness.ownerLegalName || 'Not supplied'} />
                <Detail label="Email" value={selectedBusiness.email} />
                <Detail label="Phone" value={selectedBusiness.phone || 'Not supplied'} />
                <Detail label="Registration" value={selectedBusiness.registrationType || 'Not supplied'} />
                {selectedBusiness.registrationNumber && <Detail label="CAC registration number" value={selectedBusiness.registrationNumber} />}
                <Detail label="Guarantor" value={selectedBusiness.guarantorFullName || 'Not supplied'} />
                <Detail label="Guarantor phone" value={selectedBusiness.guarantorPhone || 'Not supplied'} />
                <Detail label="Relationship to owner" value={selectedBusiness.guarantorRelationship || 'Not supplied'} />
                <Detail label="Guarantor address" value={selectedBusiness.guarantorAddress || 'Not supplied'} />
                <Detail label="Business type" value={selectedBusiness.type} />
                <Detail
                  label="Description"
                  value={selectedBusiness.description}
                />
                <Detail
                  label="Physical location"
                  value={selectedBusiness.location}
                />
                <Detail
                  label="Application date"
                  value={selectedBusiness.submitted}
                />

                <div className="rounded-xl border border-[#DCE5F2] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Submitted evidence</p>
                  <div className="mt-3 space-y-3 text-sm">
                    <EvidenceLink label={selectedBusiness.identityDocumentType || 'Owner identity document'} value={selectedBusiness.identityDocumentDataUrl} />
                    <EvidenceLink label="Business operation evidence" value={selectedBusiness.businessEvidenceDataUrl} />
                    <EvidenceLink label="Business address evidence" value={selectedBusiness.addressProofDataUrl} />
                    <EvidenceLink label={selectedBusiness.guarantorIdentityType || 'Guarantor identity document'} value={selectedBusiness.guarantorIdentityDataUrl} />
                  </div>
                  <p className="mt-3 text-xs text-gray-500">Owner declaration confirmed: {selectedBusiness.declarationsConfirmed ? 'Yes' : 'No'}</p>
                  <p className="mt-1 text-xs text-gray-500">Guarantor consent confirmed: {selectedBusiness.guarantorConsentConfirmed ? 'Yes' : 'No'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Service coverage
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedBusiness.coverage.map((area) => (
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

              {(selectedBusiness.status === 'Pending' || selectedBusiness.status === 'Appeal pending') ? (
                <>
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-900">Mandatory manual review</p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">Open each submitted file and independently confirm that it is genuine, readable and consistent with the application. Tick each check only after completing it.</p>
                  <div className="mt-3 space-y-3 text-sm text-amber-950">
                    {[
                      ['identity', 'Owner identity matches the applicant and account details'],
                      ['business', 'Business evidence supports that the business genuinely operates'],
                      ['address', 'Address evidence and contact details are consistent with the claimed location'],
                      ['guarantor', 'Guarantor identity, contact details and relationship have been checked and the guarantor has been contacted or independently confirmed'],
                    ].map(([key, label]) => <label key={key} className="flex items-start gap-2"><input type="checkbox" checked={reviewChecks.includes(key)} onChange={(event) => setReviewChecks((current) => event.target.checked ? [...current, key] : current.filter((item) => item !== key))} className="mt-0.5 h-4 w-4 accent-[#31545A]" /><span>{label}</span></label>)}
                  </div>
                </div>
                <label className="mt-4 block text-sm font-semibold text-gray-700">Review note / reason<textarea value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} rows={3} maxLength={1000} placeholder="Explain the decision or specify exactly what evidence is missing." className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm font-normal" /></label>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    onClick={() =>
                      updateStatus(selectedBusiness.id, 'Approved', reviewNote.trim() || 'All required checks completed. Application approved.')
                    }
                    disabled={reviewChecks.length !== 4 || !selectedBusiness.identityDocumentDataUrl || !selectedBusiness.businessEvidenceDataUrl || !selectedBusiness.addressProofDataUrl || !selectedBusiness.declarationsConfirmed || !selectedBusiness.guarantorFullName || !selectedBusiness.guarantorPhone || !selectedBusiness.guarantorAddress || !selectedBusiness.guarantorRelationship || !selectedBusiness.guarantorIdentityDataUrl || !selectedBusiness.guarantorConsentConfirmed}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCircle2 size={17} />
                    Approve business
                  </button>

                  <button
                    onClick={() => updateStatus(selectedBusiness.id, 'Needs information', reviewNote.trim())}
                    disabled={!reviewNote.trim()}
                    className="rounded-lg bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-900 disabled:opacity-40"
                  >
                    Request more information
                  </button>
                  <button
                    onClick={() => updateStatus(selectedBusiness.id, 'Rejected', reviewNote.trim())}
                    disabled={!reviewNote.trim()}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-40"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>
                </div>
                </>
              ) : (
                <div className="mt-7 rounded-lg bg-[#F4F7FC] p-4 text-sm text-gray-600">
                  This business is currently {selectedBusiness.status.toLowerCase().replaceAll('_', ' ')}.
                </div>
              )}
              {selectedBusiness.reviewHistory && selectedBusiness.reviewHistory.length > 0 && <section className="mt-6 border-t border-gray-100 pt-4"><h3 className="text-sm font-semibold text-[#102A56]">Audit history</h3><ol className="mt-3 space-y-3">{selectedBusiness.reviewHistory.slice().reverse().map((event, index) => <li key={index} className="border-l-2 border-[#B6C98A] pl-3"><p className="text-sm font-semibold text-gray-800">{event.action}</p><p className="mt-1 whitespace-pre-wrap text-xs text-gray-600">{event.note}</p><p className="mt-1 text-[11px] text-gray-400">{event.actor} · {new Date(event.at).toLocaleString()}</p></li>)}</ol></section>}

              {selectedBusiness.status === 'Approved' && selectedBusiness.userId && (
                <div className="mt-4 rounded-xl border border-[#DCE5F2] p-4">
                  <p className="font-semibold text-[#102A56]">Featured promotion</p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">Featured businesses can appear in the rotating homepage promotion carousel. Approval is controlled by you.</p>
                  <button type="button" onClick={() => toggleFeatured(selectedBusiness)} className="mt-3 w-full rounded-lg bg-[#102A56] px-4 py-3 text-sm font-semibold text-white">
                    {selectedBusiness.featured ? 'Remove from featured carousel' : 'Approve featured placement'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

function EvidenceLink({ label, value }: { label: string; value?: string }) {
  if (!value) return <p className="text-xs text-red-600">{label}: Not provided</p>
  return <a href={value} target="_blank" rel="noreferrer" className="inline-flex font-semibold text-[#315C91] underline underline-offset-2">{label} — open attachment</a>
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