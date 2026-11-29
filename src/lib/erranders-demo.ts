export const FUTO_AREAS = [
  'Eziobodo', 'Umuchima', 'NDDC Hostel', 'Tetfund Boys', 'Tetfund Girls',
  'Hostel A', 'Hostel B', 'Hostel C', 'Hostel D', 'Hostel E',
  'Inside School', 'Campus Gate', 'FUTO',
] as const

export const BUSINESS_AREAS = [...FUTO_AREAS] as const

export type FutoArea = typeof FUTO_AREAS[number]
export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected'
export type ErrandStatus = 'Pending review' | 'Open' | 'Assigned' | 'In progress' | 'Awaiting confirmation' | 'Completed' | 'Cancelled'

export interface ErrandRecord {
  id: string
  customerId: string
  customerName: string
  title: string
  category: string
  taskType?: 'Pickup & delivery' | 'In-person assistance' | 'Other'
  description: string
  pickup: string
  destination: string
  serviceArea: string
  price: number
  agreedPrice?: number
  createdAt: string
  status: ErrandStatus
  moderationStatus: ReviewStatus
  matchedTaskerIds?: string[]
  assignedTaskerId?: string
  assignedTaskerName?: string
  paymentStatus?: 'Not due' | 'Pending' | 'Paid'
  paymentDeadline?: string
  commissionDue?: number
  customerRating?: number
  customerReview?: string
}

export interface TaskerServiceRecord {
  id: string
  taskerId: string
  taskerName: string
  title: string
  description: string
  category: string
  price: number
  serviceAreas: string[]
  active: boolean
}

export interface TaskerServiceBooking {
  id: string
  serviceId: string
  taskerId: string
  taskerName: string
  customerId: string
  customerName: string
  serviceTitle: string
  proposedPrice: number
  agreedPrice?: number
  status: 'Pending' | 'Countered' | 'Accepted' | 'Rejected' | 'In progress' | 'Awaiting confirmation' | 'Completed'
  commissionDue?: number
  paymentStatus?: 'Pending' | 'Paid' | 'Not due'
  paymentDeadline?: string
  customerRating?: number
  createdAt: string
}

export interface TaskerOfferMessage {
  id: string
  senderId: string
  senderRole: 'customer' | 'tasker'
  amount: number
  message?: string
  createdAt: string
}

export interface TaskerOffer {
  id: string
  errandId: string
  taskerId: string
  taskerName: string
  proposedPrice: number
  customerCounterPrice?: number
  currentPrice?: number
  lastOfferBy?: 'customer' | 'tasker'
  history?: TaskerOfferMessage[]
  message: string
  status: 'Pending' | 'Countered' | 'TaskerCountered' | 'Accepted' | 'Declined'
  createdAt: string
}

export interface TaskerTrustRecord {
  userId: string
  studentStatus: ReviewStatus
  isVerifiedTasker: boolean
  verifiedAt?: string
  verifiedBy?: string
  badgeNote?: string
  premiumPricingEnabled: boolean
  premiumTaskFee?: number
  completedJobs: number
  averageRating?: number
  serviceAreas: string[]
}

export interface BusinessRecord {
  id: string
  ownerId: string
  name: string
  category: string
  type: 'Product Vendor' | 'Service Provider' | 'Hybrid'
  description: string
  primaryLocation: string
  serviceAreas: string[]
  onlineOnly: boolean
  phone?: string
  whatsapp?: string
  openingHours?: string
  logoDataUrl?: string
  coverImageDataUrl?: string
  verified: boolean
  reviewStatus: ReviewStatus
  featured: boolean
  products: BusinessListing[]
  fulfillmentOptions?: ('Delivery' | 'Pickup' | 'Appointments' | 'Online')[]
  portfolioImages?: string[]
  promotionRequested?: boolean
  promotionText?: string
}

export interface BusinessListing {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageDataUrl?: string
  images?: string[]
  available: boolean
}

export interface TaskerApplicationRecord {
  id: number
  userId: string
  name: string
  email: string
  department: string
  level: string
  studentId: string
  institution: string
  areas: string[]
  submitted: string
  status: ReviewStatus
}

export const STORAGE = {
  errands: 'erranders-demo-errands-v2',
  offers: 'erranders-demo-tasker-offers-v2',
  taskerTrust: 'erranders-demo-tasker-trust-v2',
  businesses: 'erranders-demo-businesses-v2',
  taskerApplications: 'erranders-demo-tasker-applications-v2',
  taskerServices: 'erranders-demo-tasker-services-v2',
  serviceBookings: 'erranders-demo-service-bookings-v2',
  businessApplications: 'erranders-demo-business-applications-v2',
  taskerProfile: 'erranders-demo-tasker-profile-v2',
} as const

export function readList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value as T[] : []
  } catch {
    return []
  }
}

export function writeList<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function readRecord<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

export function userKey(base: string, userId?: string): string {
  return base + ':' + (userId || 'anonymous')
}

export function formatNaira(amount: number): string {
  return '₦' + amount.toLocaleString('en-NG')
}

export function calculateCommission(agreedPrice: number): number {
  return agreedPrice >= 1000 ? Math.round(agreedPrice * 0.05) : 0
}

export function getTaskerTrust(userId: string): TaskerTrustRecord {
  const records = readList<TaskerTrustRecord>(STORAGE.taskerTrust)
  return records.find((record) => record.userId === userId) || {
    userId,
    studentStatus: 'Pending',
    isVerifiedTasker: false,
    premiumPricingEnabled: false,
    completedJobs: 0,
    serviceAreas: [],
  }
}

export function saveTaskerTrust(record: TaskerTrustRecord): void {
  const records = readList<TaskerTrustRecord>(STORAGE.taskerTrust)
  writeList(STORAGE.taskerTrust, [...records.filter((item) => item.userId !== record.userId), record])
}

export function getErrands(): ErrandRecord[] {
  return readList<ErrandRecord>(STORAGE.errands)
}

export function saveErrands(errands: ErrandRecord[]): void {
  writeList(STORAGE.errands, errands)
}

export function getBusinesses(): BusinessRecord[] {
  return readList<BusinessRecord>(STORAGE.businesses)
}

export function saveBusinesses(businesses: BusinessRecord[]): void {
  writeList(STORAGE.businesses, businesses)
}
