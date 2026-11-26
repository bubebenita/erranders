import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  MessageCircle,
  Package,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Store,
  Trash2,
  Wallet,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { BUSINESS_AREAS, FUTO_AREAS, STORAGE, getBusinesses, getErrands, getTaskerTrust, formatNaira, readList, saveBusinesses, saveTaskerTrust, writeList, type BusinessRecord, type BusinessListing, type TaskerServiceRecord, type TaskerServiceBooking } from '../../lib/erranders-demo'

const orderKey = 'erranders-demo-business-orders-v2'

function DemoNotice({ children }: { children: string }) {
  return <div className="rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-xs leading-5 text-[#737B73]"><span className="font-semibold text-[#31545A]">Demo mode.</span> {children}</div>
}

export function BusinessStorefrontManagerPage() {
  const { user } = useAuth()
  const ownerId = user?.id || 'demo-business'
  const existing = getBusinesses().find((item) => item.ownerId === ownerId)
  const [name, setName] = useState(existing?.name || (user?.name ? user.name + "'s Store" : 'My Store'))
  const [category, setCategory] = useState(existing?.category || 'Food & groceries')
  const [type, setType] = useState<BusinessRecord['type']>(existing?.type || 'Hybrid')
  const [location, setLocation] = useState(existing?.primaryLocation || 'Eziobodo')
  const [description, setDescription] = useState(existing?.description || '')
  const [coverage, setCoverage] = useState<string[]>(existing?.serviceAreas || ['Eziobodo'])
  const [onlineOnly, setOnlineOnly] = useState(existing?.onlineOnly || false)
  const [phone, setPhone] = useState(existing?.phone || '')
  const [whatsapp, setWhatsapp] = useState(existing?.whatsapp || '')
  const [openingHours, setOpeningHours] = useState(existing?.openingHours || '')
  const [fulfillment, setFulfillment] = useState<NonNullable<BusinessRecord['fulfillmentOptions']>>(existing?.fulfillmentOptions || ['Delivery', 'Pickup'])
  const [logo, setLogo] = useState(existing?.logoDataUrl || '')
  const [cover, setCover] = useState(existing?.coverImageDataUrl || '')
  const [portfolio, setPortfolio] = useState<string[]>(existing?.portfolioImages || [])
  const [saved, setSaved] = useState(false)
  const [promotionRequested, setPromotionRequested] = useState(existing?.promotionRequested || false)
  const [isFeatured] = useState(existing?.featured || false)

  const [error, setError] = useState('')
  const toggleArea = (area: string) => setCoverage((current) => current.includes(area) ? current.filter((item) => item !== area) : [...current, area])
  const toggleFulfillment = (value: NonNullable<BusinessRecord['fulfillmentOptions']>[number]) => setFulfillment((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  const readImages = (files: FileList | null, setter: (values: string[]) => void, multiple: boolean) => {
    if (!files) return
    const selected = Array.from(files).filter((file) => file.type.startsWith('image/')).slice(0, multiple ? 4 : 1)
    if (selected.some((file) => file.size > 400 * 1024)) { setError('Each image must be 400KB or smaller for this browser demo.'); return }
    Promise.all(selected.map((file) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file) }))).then((values) => { setter(multiple ? [...portfolio, ...values].slice(0, 8) : values); setError('') }).catch(() => setError('Could not read the selected image.'))
  }
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onlineOnly && !location && coverage.length === 0) { setError('Add a physical location, service area or mark the business as online-only.'); return }
    const current = getBusinesses()
    const previous = current.find((item) => item.ownerId === ownerId)
    const next: BusinessRecord = { id: previous?.id || 'business-' + ownerId, ownerId, name: name.trim(), category, type, description: description.trim(), primaryLocation: onlineOnly ? 'Online' : location, serviceAreas: onlineOnly ? [] : coverage, onlineOnly, phone: phone.trim(), whatsapp: whatsapp.trim(), openingHours: openingHours.trim(), logoDataUrl: logo || undefined, coverImageDataUrl: cover || undefined, portfolioImages: portfolio, fulfillmentOptions: onlineOnly ? ['Online'] : fulfillment, verified: previous?.verified || false, reviewStatus: previous?.reviewStatus || 'Pending', featured: previous?.featured || false, promotionRequested: previous?.promotionRequested || false, promotionText: previous?.promotionText, products: previous?.products || [] }
    saveBusinesses([...current.filter((item) => item.ownerId !== ownerId), next])
    setSaved(true); setError('')
  }
  const input = 'w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm text-[#252925] outline-none focus:border-[#78916A]'
  return <DashboardLayout title="My storefront" description="Build the public business page customers will discover in the Erranders marketplace."><div className="mx-auto max-w-4xl space-y-5"><DemoNotice>Your storefront profile, gallery and catalogue share the same records as the public marketplace. It becomes visible after admin approval.</DemoNotice><form onSubmit={save} className="space-y-6 rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-8"><div><h2 className="font-semibold">Store identity</h2><p className="mt-1 text-xs text-[#858C83]">Tell customers who you are and what you offer.</p></div><div className="grid gap-5 sm:grid-cols-2"><label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Business name</span><input required maxLength={70} value={name} onChange={(event) => setName(event.target.value)} className={input} /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Business category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className={input}>{['Food & groceries', 'Food & drinks', 'Beauty & skincare', 'Fashion & accessories', 'Laundry', 'Beauty services', 'Photography', 'Other services'].map((item) => <option key={item}>{item}</option>)}</select></label><label className="block"><span className="mb-2 block text-sm font-semibold">Business model</span><select value={type} onChange={(event) => setType(event.target.value as BusinessRecord['type'])} className={input}><option>Product Vendor</option><option>Service Provider</option><option>Hybrid</option></select></label><label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Description</span><textarea required rows={4} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} className={input} /><span className="mt-1 block text-right text-xs text-[#858C83]">{description.length}/500</span></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-2 block text-sm font-semibold">Business logo</span><input type="file" accept="image/*" onChange={(event) => readImages(event.target.files, (values) => setLogo(values[0] || ''), false)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{logo && <img src={logo} alt="Business logo preview" className="mt-3 h-20 w-20 rounded-xl object-cover" />}</label><label className="block"><span className="mb-2 block text-sm font-semibold">Cover image</span><input type="file" accept="image/*" onChange={(event) => readImages(event.target.files, (values) => setCover(values[0] || ''), false)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{cover && <img src={cover} alt="Business cover preview" className="mt-3 h-20 w-full rounded-xl object-cover" />}</label></div><label className="flex items-center gap-3 rounded-xl border border-[#DFE2D9] p-4 text-sm"><input type="checkbox" checked={onlineOnly} onChange={(event) => setOnlineOnly(event.target.checked)} className="h-4 w-4 accent-[#31545A]" />This business operates online only</label>{!onlineOnly && <div className="grid gap-5 sm:grid-cols-2"><label className="block"><span className="mb-2 block text-sm font-semibold">Physical location (optional)</span><select value={location} onChange={(event) => setLocation(event.target.value)} className={input}><option value="">Not specified</option>{BUSINESS_AREAS.map((item) => <option key={item}>{item}</option>)}</select></label><fieldset><legend className="text-sm font-semibold">Service areas</legend><div className="mt-2 grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">{BUSINESS_AREAS.map((area) => <label key={area} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={coverage.includes(area)} onChange={() => toggleArea(area)} className="h-4 w-4 accent-[#31545A]" />{area}</label>)}</div></fieldset></div>}<div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-2 block text-sm font-semibold">Phone</span><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={input} /></label><label className="block"><span className="mb-2 block text-sm font-semibold">WhatsApp number</span><input type="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} className={input} /></label><label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Opening hours / availability</span><input value={openingHours} onChange={(event) => setOpeningHours(event.target.value)} placeholder="e.g. Mon–Sat, 9am–7pm or by appointment" className={input} /></label></div><fieldset><legend className="text-sm font-semibold">How customers can fulfil orders</legend><div className="mt-3 flex flex-wrap gap-3">{(['Delivery', 'Pickup', 'Appointments'] as const).map((value) => <label key={value} className="flex items-center gap-2 rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm"><input type="checkbox" checked={fulfillment.includes(value)} onChange={() => toggleFulfillment(value)} className="h-4 w-4 accent-[#31545A]" />{value}</label>)}</div></fieldset>{type !== 'Product Vendor' && <div><label className="block text-sm font-semibold">Service portfolio / gallery (up to 4 images)</label><input type="file" accept="image/*" multiple onChange={(event) => readImages(event.target.files, setPortfolio, true)} className="mt-2 w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" /><div className="mt-3 grid grid-cols-4 gap-2">{portfolio.map((image, index) => <img key={index} src={image} alt={'Portfolio image ' + (index + 1)} className="h-20 w-full rounded-lg object-cover" />)}</div></div>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<div className="flex flex-col-reverse justify-between gap-3 border-t border-[#EEF0EA] pt-5 sm:flex-row sm:items-center"><p className="text-xs text-[#858C83]">Admin approval controls verification and public listing.</p><button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white"><Save size={16} /> Save storefront</button></div>{saved && <p role="status" className="text-sm font-semibold text-[#52664C]">Storefront details saved.</p>}</form><div className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><h3 className="font-semibold">Promotions</h3><p className="mt-1 text-sm text-[#737B73]">Request a featured placement. Erranders admin reviews promotional placements before they appear in the rotating marketplace banners.</p><button type="button" onClick={() => { const records = getBusinesses(); const current = records.find((item) => item.ownerId === ownerId); if (current) { saveBusinesses(records.map((item) => item.ownerId === ownerId ? { ...item, promotionRequested: true } : item)); setPromotionRequested(true) } }} className="mt-3 rounded-xl border border-[#DFE2D9] px-4 py-2.5 text-sm font-semibold text-[#31545A]">Request featured promotion</button><p className="mt-2 text-xs text-[#858C83]">{isFeatured ? 'Your business is currently featured.' : promotionRequested ? 'Promotion request submitted for admin review.' : 'Not currently featured.'}</p></div></div></DashboardLayout>
}
export function BusinessProductsPage() {
  const { user } = useAuth()
  const ownerId = user?.id || 'demo-business'
  const business = getBusinesses().find((item) => item.ownerId === ownerId)
  const [products, setProducts] = useState<BusinessListing[]>(business?.products || [])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Products')
  const [images, setImages] = useState<string[]>([])
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const persist = (next: BusinessListing[]) => {
    setProducts(next)
    const current = getBusinesses()
    const existing = current.find((item) => item.ownerId === ownerId)
    const record: BusinessRecord = existing || { id: 'business-' + ownerId, ownerId, name: user?.name ? user.name + "'s Store" : 'My Store', category: 'Other services', type: 'Hybrid', description: '', primaryLocation: 'Eziobodo', serviceAreas: ['Eziobodo'], onlineOnly: false, verified: false, reviewStatus: 'Pending', featured: false, products: [] }
    saveBusinesses([...current.filter((item) => item.ownerId !== ownerId), { ...record, products: next }])
    setSaved(true)
  }
  const addProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amount = Number(price)
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) { setError('Enter a product or service name and a valid price.'); return }
    persist([{ id: 'P-' + Date.now(), name: name.trim(), description: description.trim(), price: amount, category, imageDataUrl: images[0], images, available: true }, ...products])
    setName(''); setDescription(''); setPrice(''); setImages([]); setError('')
  }
  const readImages = (files: FileList | null) => {
    if (!files) return
    const selected = Array.from(files).filter((file) => file.type.startsWith('image/')).slice(0, 3)
    if (selected.some((file) => file.size > 400 * 1024)) { setError('Each image must be 400KB or smaller for this browser demo.'); return }
    Promise.all(selected.map((file) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file) }))).then(setImages).catch(() => setError('Could not read one of the selected images.'))
  }
  const removeProduct = (id: string) => persist(products.filter((item) => item.id !== id))
  const toggleAvailability = (id: string) => persist(products.map((item) => item.id === id ? { ...item, available: !item.available } : item))
  const input = 'w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]'
  return <DashboardLayout title="Products & services" description="Manage the catalogue shown on your public business storefront."><div className="space-y-5"><DemoNotice>Catalogue edits update the same storefront record used by the public marketplace. Image files are stored in this browser demo; production uploads will use Supabase Storage.</DemoNotice><form onSubmit={addProduct} className="rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-7"><h2 className="font-semibold">Add a product or service</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><label className="block"><span className="mb-2 block text-sm font-semibold">Name</span><input required value={name} onChange={(event) => setName(event.target.value)} maxLength={80} className={input} /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Price (₦)</span><input required type="text" inputMode="numeric" pattern="[0-9]*" value={price} onChange={(event) => setPrice(event.target.value.replace(/[^0-9]/g, ''))} className={input} /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Listing type</span><select value={category} onChange={(event) => setCategory(event.target.value)} className={input}><option>Products</option><option>Services</option><option>Food</option><option>Personal care</option><option>Other</option></select></label><label className="block"><span className="mb-2 block text-sm font-semibold">Description</span><input value={description} onChange={(event) => setDescription(event.target.value)} maxLength={200} className={input} /></label><label className="block md:col-span-2"><span className="mb-2 block text-sm font-semibold">Product gallery (up to 3 images, 400KB each)</span><input type="file" accept="image/*" multiple onChange={(event) => readImages(event.target.files)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" /><span className="mt-1 block text-xs text-[#858C83]">{images.length} images selected</span></label></div>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white"><Plus size={16} /> Add listing</button>{saved && <span className="ml-3 text-xs font-semibold text-[#52664C]">Saved</span>}</form><section className="rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-7"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Your catalogue</h2><p className="mt-1 text-xs text-[#858C83]">{products.length} listings</p></div><span className="rounded-full bg-[#E8EBE2] px-3 py-1 text-xs font-semibold text-[#52664C]">Storefront catalogue</span></div>{products.length ? <div className="mt-5 divide-y divide-[#EEF0EA]">{products.map((item) => <article key={item.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">{item.imageDataUrl && <img src={item.imageDataUrl} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />}<div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide text-[#78916A]">{item.category}</p><h3 className="mt-1 font-semibold">{item.name}</h3><p className="mt-1 text-sm text-[#737B73]">{item.description || 'No description added.'}</p><p className="mt-2 font-semibold text-[#31545A]">₦{item.price.toLocaleString('en-NG')}</p><span className={'mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ' + (item.available ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600')}>{item.available ? 'Available' : 'Out of stock / unavailable'}</span></div><div className="flex items-center gap-2"><button type="button" onClick={() => toggleAvailability(item.id)} className="rounded-lg border border-[#DFE2D9] px-3 py-2 text-xs font-semibold text-[#31545A]">{item.available ? 'Mark unavailable' : 'Mark available'}</button><button type="button" onClick={() => removeProduct(item.id)} aria-label={'Remove ' + item.name} className="rounded-lg border border-red-100 p-2.5 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div></article>)}</div> : <p className="py-10 text-center text-sm text-[#858C83]">Your catalogue is empty. Add your first listing above.</p>}</section></div></DashboardLayout>
}
type DemoOrder = { id: string; businessId: string; ownerId: string; customerId: string; customerName: string; item: string; amount: number; status: 'New' | 'Processing' | 'Completed'; createdAt: string; requestType?: string; fulfillment?: string; appointmentDate?: string }

export function BusinessOrdersPage() {
  const { user } = useAuth()
  const ownerId = user?.id || 'demo-business'
  const [orders, setOrders] = useState<DemoOrder[]>(() => readList<DemoOrder>(orderKey).filter((item) => item.ownerId === ownerId))
  const updateStatus = (id: string, status: DemoOrder['status']) => {
    const all = readList<DemoOrder>(orderKey).map((item) => item.id === id && item.ownerId === ownerId ? { ...item, status } : item)
    writeList(orderKey, all)
    setOrders(all.filter((item) => item.ownerId === ownerId))
  }
  return <DashboardLayout title="Orders & enquiries" description="Manage customer requests sent from your public storefront."><div className="space-y-5"><DemoNotice>These are customer requests created from your published storefront in this browser demo. Payments and live customer notifications are not connected.</DemoNotice>{orders.length ? <div className="space-y-3">{orders.map((order) => <article key={order.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:flex-row sm:items-center"><div><p className="text-xs text-[#858C83]">{order.id} · {new Date(order.createdAt).toLocaleString()}</p><h3 className="mt-2 font-semibold">{order.item}</h3><p className="mt-1 text-sm text-[#737B73]">Customer: {order.customerName}</p><p className="mt-1 text-xs text-[#858C83]">{order.requestType || 'Product request'}{order.fulfillment ? ' · ' + order.fulfillment : ''}{order.appointmentDate ? ' · ' + order.appointmentDate : ''}</p><p className="mt-2 font-semibold text-[#31545A]">₦{order.amount.toLocaleString('en-NG')}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-[#E8EBE2] px-3 py-1.5 text-xs font-semibold text-[#52664C]">{order.status}</span><select aria-label={'Update order ' + order.id} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as DemoOrder['status'])} className="rounded-lg border border-[#DFE2D9] bg-white px-3 py-2 text-sm"><option>New</option><option>Processing</option><option>Completed</option></select></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-[#C9D0C4] bg-white p-10 text-center"><Package className="mx-auto text-[#78916A]" size={28} /><h3 className="mt-3 font-semibold">No customer requests yet</h3><p className="mt-1 text-sm text-[#858C83]">Requests from your public storefront will appear here.</p></div>}</div></DashboardLayout>
}

export function TaskerDirectoryPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [area, setArea] = useState('All areas')
  const [bookings, setBookings] = useState<TaskerServiceBooking[]>(() => readList<TaskerServiceBooking>(STORAGE.serviceBookings))
  const applications = readList<StudentTaskerApplication>(STORAGE.taskerApplications)
  const taskers = applications.filter((item) => item.status === 'Approved').map((item) => {
    const trust = getTaskerTrust(item.userId)
    return { id: item.userId, name: item.name, area: item.areas.join(', '), areas: item.areas, specialty: item.department, verified: trust.isVerifiedTasker, completedJobs: trust.completedJobs, averageRating: trust.averageRating, photo: localStorage.getItem('erranders-demo-profile-photo:' + item.userId) || '', initials: item.name.split(' ').map((part) => part[0]).join('').slice(0, 2) }
  })
  const services = readList<TaskerServiceRecord>(STORAGE.taskerServices).filter((item) => item.active && (area === 'All areas' || item.serviceAreas.includes(area)) && (!search || [item.title, item.description, item.category, item.taskerName].some((value) => value.toLowerCase().includes(search.toLowerCase()))))
  const requestService = (service: TaskerServiceRecord) => {
    if (!user || service.taskerId === user.id) return
    if (bookings.some((item) => item.serviceId === service.id && item.customerId === user.id && item.status !== 'Rejected' && item.status !== 'Completed')) return
    const booking: TaskerServiceBooking = { id: 'BOOK-' + Date.now(), serviceId: service.id, taskerId: service.taskerId, taskerName: service.taskerName, customerId: user.id, customerName: user.name, serviceTitle: service.title, proposedPrice: service.price, status: 'Pending', createdAt: new Date().toISOString() }
    const next = [booking, ...bookings]
    writeList(STORAGE.serviceBookings, next)
    setBookings(next)
  }
  return <DashboardLayout title="Find taskers" description="Browse student-approved taskers and book their fixed-price services."><div className="space-y-5"><DemoNotice>Tasker-listed services are separate from customer-posted errands. Service bookings use the provider's fixed price, with acceptance and payment handled separately.</DemoNotice><div className="grid gap-3 sm:grid-cols-[1fr_220px]"><label className="relative block"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899188]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search taskers or services..." className="w-full rounded-xl border border-[#DFE2D9] bg-white py-3 pl-10 pr-4 text-sm" /></label><select value={area} onChange={(event) => setArea(event.target.value)} className="rounded-xl border border-[#DFE2D9] bg-white px-3 py-3 text-sm"><option>All areas</option>{FUTO_AREAS.map((item) => <option key={item}>{item}</option>)}</select></div><section><div className="flex items-end justify-between"><div><h2 className="font-semibold">Book a tasker service</h2><p className="mt-1 text-xs text-[#858C83]">Fixed-price services offered by approved taskers.</p></div><span className="text-xs text-[#858C83]">{services.length} listings</span></div>{services.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{services.map((service) => { const trust = getTaskerTrust(service.taskerId); const alreadyRequested = bookings.some((item) => item.serviceId === service.id && item.customerId === user?.id && item.status !== 'Rejected' && item.status !== 'Completed'); return <article key={service.id} className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#E8EBE2] px-3 py-1 text-xs font-semibold text-[#52664C]">{service.category}</span>{trust.isVerifiedTasker && <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF0F8] px-2.5 py-1 text-[11px] font-semibold text-[#315C91]"><ShieldCheck size={12} /> Verified Tasker</span>}</div><h3 className="mt-4 font-semibold">{service.title}</h3><p className="mt-2 text-sm leading-6 text-[#737B73]">{service.description}</p><p className="mt-3 text-xs text-[#858C83]">By {service.taskerName} · {service.serviceAreas.join(', ')}</p><p className="mt-3 text-xl font-semibold text-[#31545A]">₦{service.price.toLocaleString('en-NG')}</p><button disabled={!user || service.taskerId === user.id || alreadyRequested} onClick={() => requestService(service)} className="mt-4 w-full rounded-xl bg-[#31545A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40">{alreadyRequested ? 'Request already sent' : service.taskerId === user?.id ? 'Your listing' : 'Request this service'}</button></article>})}</div> : <p className="mt-4 rounded-xl bg-white p-8 text-center text-sm text-[#858C83]">No active service listings match this area yet.</p>}</section><section><div><h2 className="font-semibold">Tasker profiles</h2><p className="mt-1 text-xs text-[#858C83]">Browse approved student profiles and their service coverage.</p></div><div className="mt-4 grid gap-4 md:grid-cols-2">{taskers.filter((item) => [item.name, item.area, item.specialty].some((value) => value.toLowerCase().includes(search.toLowerCase())) && (area === 'All areas' || item.areas.includes(area))).map((item) => <article key={item.id} className="flex items-center gap-4 rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EBE2] font-semibold text-[#31545A]">{item.photo ? <img src={item.photo} alt={item.name} className="h-full w-full object-cover" /> : item.initials}</div><div className="min-w-0 flex-1"><h3 className="font-semibold">{item.name}</h3><p className="mt-1 text-xs text-[#737B73]">{item.specialty} · {item.area}</p><p className="mt-1 text-xs text-[#858C83]">{item.completedJobs} customer-confirmed jobs{item.averageRating ? ' · ' + item.averageRating + ' / 5 rating' : ''}</p>{item.verified && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#EAF0F8] px-2.5 py-1 text-[11px] font-semibold text-[#315C91]"><ShieldCheck size={12} /> Verified Tasker</span>}</div><Link to="/dashboard/messages" className="rounded-lg bg-[#E8EBE2] p-3 text-[#31545A]" aria-label={'Message ' + item.name}><MessageCircle size={18} /></Link></article>)}</div></section></div></DashboardLayout>
}

export function ProfilePage({ role }: { role: 'customer' | 'tasker' | 'business' }) {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const profilePhotoKey = 'erranders-demo-profile-photo:' + (user?.id || 'anonymous')
  const [profilePhoto, setProfilePhoto] = useState(() => localStorage.getItem(profilePhotoKey) || '')
  const [phone, setPhone] = useState(localStorage.getItem('erranders-demo-phone:' + (user?.id || 'anonymous')) || '')
  const [area, setArea] = useState(localStorage.getItem('erranders-demo-area:' + (user?.id || 'anonymous')) || 'Eziobodo')
  const [saved, setSaved] = useState(false)
  const [taskerTrust, setTaskerTrust] = useState(() => getTaskerTrust(user?.id || 'demo-tasker'))
  const [premiumTaskFee, setPremiumTaskFee] = useState(String(taskerTrust.premiumTaskFee || ''))
  const [taskerServices, setTaskerServices] = useState<TaskerServiceRecord[]>(() => readList<TaskerServiceRecord>(STORAGE.taskerServices).filter((item) => item.taskerId === (user?.id || 'demo-tasker')))
  const [serviceTitle, setServiceTitle] = useState('')
  const [serviceDescription, setServiceDescription] = useState('')
  const [servicePrice, setServicePrice] = useState('')
  const [serviceCategory, setServiceCategory] = useState('Errand service')
  const [serviceAreas, setServiceAreas] = useState<string[]>(taskerTrust.serviceAreas)
  const persistTaskerServices = (next: TaskerServiceRecord[]) => {
    const all = readList<TaskerServiceRecord>(STORAGE.taskerServices)
    writeList(STORAGE.taskerServices, [...all.filter((item) => item.taskerId !== (user?.id || 'demo-tasker')), ...next])
    setTaskerServices(next)
  }
  const addTaskerService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amount = Number(servicePrice)
    if (!user || taskerTrust.studentStatus !== 'Approved' || !serviceTitle.trim() || !serviceDescription.trim() || !Number.isFinite(amount) || amount <= 0 || serviceAreas.length === 0) return
    const newService: TaskerServiceRecord = { id: 'SERVICE-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), taskerId: user.id, taskerName: user.name, title: serviceTitle.trim(), description: serviceDescription.trim(), category: serviceCategory, price: amount, serviceAreas: [...serviceAreas], active: true }
    persistTaskerServices([newService, ...taskerServices])
    setServiceTitle(''); setServiceDescription(''); setServicePrice('')
  }
  const title = role === 'tasker' ? 'Tasker profile' : role === 'business' ? 'Business profile' : 'My profile'
  const description = role === 'tasker' ? 'Manage the details customers see when considering you for an errand.' : role === 'business' ? 'Manage your business account information.' : 'Keep your account details up to date.'

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    localStorage.setItem('erranders-demo-profile-name', name.trim())
    localStorage.setItem('erranders-demo-profile-email', email.trim())
    if (profilePhoto) localStorage.setItem(profilePhotoKey, profilePhoto)
    else localStorage.removeItem(profilePhotoKey)
    localStorage.setItem('erranders-demo-phone:' + (user?.id || 'anonymous'), phone.trim())
    localStorage.setItem('erranders-demo-area:' + (user?.id || 'anonymous'), area)
    setSaved(true)
  }

  return (
    <DashboardLayout title={title} description={description}>
      <div className="mx-auto max-w-3xl space-y-5"><DemoNotice>Profile edits are saved locally for this browser. They do not update your authentication account or public profile yet.</DemoNotice><form onSubmit={save} className="rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-8"><div className="mb-6 flex items-center gap-4"><div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EBE2] text-lg font-bold text-[#31545A]">{profilePhoto ? <img src={profilePhoto} alt="Profile" className="h-full w-full object-cover" /> : (name || 'U').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><div><h2 className="font-semibold">{name || 'Your profile'}</h2><p className="mt-1 text-xs text-[#858C83]">{role.charAt(0).toUpperCase() + role.slice(1)} account</p></div></div><label className="mb-5 block"><span className="mb-2 block text-sm font-semibold">Profile photo</span><input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!file.type.startsWith('image/') || file.size > 400 * 1024) return; const reader = new FileReader(); reader.onload = () => { setProfilePhoto(String(reader.result)); setSaved(false) }; reader.readAsDataURL(file) }} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" /><span className="mt-1 block text-xs text-[#858C83]">Image files up to 400KB are supported in this demo.</span></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-2 block text-sm font-semibold">Full name</span><input required value={name} onChange={(event) => { setName(event.target.value); setSaved(false) }} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Email address</span><input required type="email" value={email} onChange={(event) => { setEmail(event.target.value); setSaved(false) }} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Phone number</span><input type="tel" value={phone} onChange={(event) => { setPhone(event.target.value); setSaved(false) }} placeholder="Add a contact number" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Preferred area</span><select value={area} onChange={(event) => { setArea(event.target.value); setSaved(false) }} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]">{FUTO_AREAS.map((item) => <option key={item}>{item}</option>)}</select></label></div><button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white"><Save size={16} /> Save profile</button>{saved && <p role="status" className="mt-3 text-sm font-semibold text-[#52664C]">Profile changes saved in this browser.</p>}</form>{role === 'tasker' && <><section className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 text-[#31545A]" size={22} /><div><h3 className="font-semibold">Special Verified Tasker badge</h3><p className="mt-1 text-sm leading-6 text-[#737B73]">This badge is manually awarded by Erranders after reviewing your reliability and completed work. Student approval alone does not grant it.</p><span className={'mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ' + (taskerTrust.isVerifiedTasker ? 'bg-green-50 text-green-700' : 'bg-[#F5EEDB] text-[#92712F]')}>{taskerTrust.isVerifiedTasker ? 'Verified Tasker' : 'Not yet awarded'}</span></div></div><div className="mt-5 border-t border-[#EEF0EA] pt-5"><label className="block max-w-sm"><span className="mb-2 block text-sm font-semibold">Your preferred premium task fee (₦)</span><input type="text" inputMode="numeric" pattern="[0-9]*" value={premiumTaskFee} onChange={(event) => setPremiumTaskFee(event.target.value.replace(/[^0-9]/g, ''))} disabled={!taskerTrust.isVerifiedTasker} placeholder="e.g. 2500" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm disabled:bg-[#F5F5F0]" /></label><p className="mt-2 text-xs leading-5 text-[#858C83]">{taskerTrust.isVerifiedTasker ? 'This becomes your suggested quote when you send offers. Customers still decide whether to accept.' : 'Only manually verified taskers can save a premium default fee. You can still send normal offers after student approval.'}</p><button type="button" disabled={!taskerTrust.isVerifiedTasker || !Number.isFinite(Number(premiumTaskFee)) || Number(premiumTaskFee) <= 0} onClick={() => { const next = { ...taskerTrust, premiumPricingEnabled: true, premiumTaskFee: Number(premiumTaskFee) }; saveTaskerTrust(next); setTaskerTrust(next) }} className="mt-3 rounded-xl bg-[#31545A] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Save premium fee</button></div></section><section className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">Services you offer</h3><p className="mt-1 text-sm text-[#737B73]">Publish as many separate services as you offer. Each listing has its own title, description, category, price and coverage areas.</p></div><span className="rounded-full bg-[#E8EBE2] px-3 py-1 text-xs font-semibold text-[#31545A]">{taskerServices.length} {taskerServices.length === 1 ? "listing" : "listings"}</span></div><form onSubmit={addTaskerService} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="block"><span className="mb-1 block text-xs font-semibold">Service title</span><input required value={serviceTitle} onChange={(event) => setServiceTitle(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] px-3 py-2.5 text-sm" placeholder="e.g. Grocery shopping" /></label><label className="block"><span className="mb-1 block text-xs font-semibold">Fixed price (₦)</span><input required type="text" inputMode="numeric" pattern="[0-9]*" value={servicePrice} onChange={(event) => setServicePrice(event.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 1500" className="w-full rounded-xl border border-[#DFE2D9] px-3 py-2.5 text-sm" /></label><label className="block"><span className="mb-1 block text-xs font-semibold">Category</span><select value={serviceCategory} onChange={(event) => setServiceCategory(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-3 py-2.5 text-sm"><option>Errand service</option><option>Shopping</option><option>Pickup & delivery</option><option>Laundry</option><option>Academic support</option><option>Other</option></select></label><label className="block"><span className="mb-1 block text-xs font-semibold">Description</span><input required value={serviceDescription} onChange={(event) => setServiceDescription(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] px-3 py-2.5 text-sm" /></label><fieldset className="sm:col-span-2"><legend className="text-xs font-semibold">Areas covered</legend><div className="mt-2 flex flex-wrap gap-2">{(taskerTrust.serviceAreas.length ? taskerTrust.serviceAreas : FUTO_AREAS).map((area) => <label key={area} className="flex items-center gap-2 rounded-lg border border-[#DFE2D9] px-3 py-2 text-xs"><input type="checkbox" checked={serviceAreas.includes(area)} onChange={() => setServiceAreas((current) => current.includes(area) ? current.filter((item) => item !== area) : [...current, area])} className="h-3.5 w-3.5 accent-[#31545A]" />{area}</label>)}</div></fieldset><button type="submit" disabled={taskerTrust.studentStatus !== 'Approved'} className="rounded-xl bg-[#31545A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 sm:col-span-2">{taskerTrust.studentStatus === 'Approved' ? 'Publish service listing' : 'Student approval required to publish'}</button></form><div className="mt-5 space-y-2">{taskerServices.map((service) => <div key={service.id} className="flex flex-col justify-between gap-3 rounded-xl bg-[#F7F8F3] p-4 sm:flex-row sm:items-center"><div><p className="font-semibold">{service.title}</p><p className="mt-1 text-xs text-[#737B73]">{service.category} · {service.serviceAreas.join(', ')}</p><p className="mt-1 text-sm font-semibold text-[#31545A]">₦{service.price.toLocaleString('en-NG')}</p></div><div className="flex gap-2"><button type="button" onClick={() => persistTaskerServices(taskerServices.map((item) => item.id === service.id ? { ...item, active: !item.active } : item))} className="rounded-lg border border-[#DFE2D9] px-3 py-2 text-xs font-semibold">{service.active ? 'Pause listing' : 'Activate listing'}</button><button type="button" onClick={() => persistTaskerServices(taskerServices.filter((item) => item.id !== service.id))} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600">Remove</button></div></div>)}{taskerServices.length === 0 && <p className="text-xs text-[#858C83]">You have not published a service yet.</p>}</div></section></>}</div>
    </DashboardLayout>
  )
}

type ConversationMessage = { id: string; errandId: string; senderId: string; senderName: string; text: string; createdAt: string }
const messageStorageKey = 'erranders-demo-conversation-messages-v2'

export function MessagesPage() {
  const { user } = useAuth()
  const [message, setMessage] = useState('')
  const [selectedErrandId, setSelectedErrandId] = useState('')
  const errands = getErrands().filter((item) => ['Assigned', 'In progress', 'Awaiting confirmation', 'Completed'].includes(item.status) && (item.customerId === user?.id || item.assignedTaskerId === user?.id))
  const bookings = readList<TaskerServiceBooking>(STORAGE.serviceBookings).filter((item) => ['Accepted', 'In progress', 'Awaiting confirmation', 'Completed'].includes(item.status) && (item.customerId === user?.id || item.taskerId === user?.id))
  const conversations = [
    ...errands.map((item) => ({ id: item.id, title: item.title, customerId: item.customerId, taskerId: item.assignedTaskerId, status: item.status })),
    ...bookings.map((item) => ({ id: item.id, title: item.serviceTitle, customerId: item.customerId, taskerId: item.taskerId, status: item.status })),
  ]
  const selected = conversations.find((item) => item.id === selectedErrandId) || conversations[0]
  const messages = readList<ConversationMessage>(messageStorageKey).filter((item) => item.errandId === selected?.id)
  const otherUserId = selected ? (selected.customerId === user?.id ? selected.taskerId : selected.customerId) : undefined
  const otherPhone = otherUserId ? localStorage.getItem('erranders-demo-phone:' + otherUserId) : null
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!message.trim() || !selected || !user) return
    const all = readList<ConversationMessage>(messageStorageKey)
    writeList(messageStorageKey, [...all, { id: 'MSG-' + Date.now(), errandId: selected.id, senderId: user.id, senderName: user.name, text: message.trim(), createdAt: new Date().toISOString() }])
    setMessage('')
  }
  return <DashboardLayout title="Messages" description="Contact the other person after an errand or service booking has been accepted."><div className="mx-auto max-w-3xl space-y-5"><DemoNotice>Conversations are shared between the customer and assigned tasker in this browser demo. Live messaging, notifications and calling integration still require the backend.</DemoNotice>{conversations.length ? <section className="overflow-hidden rounded-2xl border border-[#DFE2D9] bg-white"><div className="border-b border-[#EEF0EA] p-4"><label className="block text-xs font-semibold">Choose an accepted task or service<select value={selected?.id || ''} onChange={(event) => setSelectedErrandId(event.target.value)} className="mt-2 w-full rounded-xl border border-[#DFE2D9] bg-white px-3 py-3 text-sm">{conversations.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-[#737B73]">{selected?.status} · {selected?.id}</p>{otherPhone ? <a href={'tel:' + otherPhone} className="rounded-lg bg-[#E8EBE2] px-4 py-2 text-sm font-semibold text-[#31545A]">Call {selected?.customerId === user?.id ? 'tasker' : 'customer'}</a> : <span className="text-xs text-[#858C83]">Phone number not added to profile</span>}</div></div><div className="min-h-[300px] space-y-3 bg-[#FAFAF7] p-5">{messages.map((item) => <div key={item.id} className={'flex ' + (item.senderId === user?.id ? 'justify-end' : 'justify-start')}><div className={'max-w-[85%] rounded-2xl px-4 py-3 ' + (item.senderId === user?.id ? 'rounded-br-sm bg-[#31545A] text-white' : 'rounded-bl-sm bg-white text-[#252925] shadow-sm')}><p className="mb-1 text-[10px] font-semibold opacity-70">{item.senderName}</p><p className="text-sm leading-6">{item.text}</p><p className="mt-1 text-right text-[10px] opacity-60">{new Date(item.createdAt).toLocaleTimeString()}</p></div></div>)}{messages.length === 0 && <p className="py-16 text-center text-sm text-[#858C83]">No messages yet. Start the conversation.</p>}</div><form onSubmit={send} className="flex gap-2 border-t border-[#EEF0EA] p-4"><label className="min-w-0 flex-1"><span className="sr-only">Write a message</span><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a message..." className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm" /></label><button type="submit" disabled={!message.trim()} className="rounded-xl bg-[#31545A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40">Send</button></form></section> : <div className="rounded-2xl border border-dashed border-[#C9D0C4] bg-white p-10 text-center"><MessageCircle className="mx-auto text-[#78916A]" size={28} /><h3 className="mt-3 font-semibold">No active conversations</h3><p className="mt-1 text-sm text-[#858C83]">Messages and phone contact become available after a tasker accepts your errand or service request.</p></div>}</div></DashboardLayout>
}

export function TaskerEarningsPage() {
  const { user } = useAuth()
  const jobs = getErrands().filter((item) => item.assignedTaskerId === user?.id)
  const completed = jobs.filter((item) => item.status === 'Completed')
  const serviceBookings = readList<TaskerServiceBooking>(STORAGE.serviceBookings).filter((item) => item.taskerId === user?.id)
  const completedBookings = serviceBookings.filter((item) => item.status === 'Completed')
  const total = completed.reduce((sum, item) => sum + (item.agreedPrice ?? item.price), 0) + completedBookings.reduce((sum, item) => sum + (item.agreedPrice ?? item.proposedPrice), 0)
  const pending = jobs.filter((item) => item.status !== 'Completed').reduce((sum, item) => sum + (item.agreedPrice ?? item.price), 0) + serviceBookings.filter((item) => item.status !== 'Completed' && item.status !== 'Rejected').reduce((sum, item) => sum + (item.agreedPrice ?? item.proposedPrice), 0)
  return <DashboardLayout title="Earnings" description="Review your tasker earnings and payout information."><div className="space-y-5"><DemoNotice>These figures are based on customer-confirmed demo jobs. Wallet payouts and payment settlement are not connected.</DemoNotice><section className="rounded-2xl bg-[#31545A] p-7 text-white sm:p-9"><div className="flex items-center gap-3 text-white/70"><Wallet size={19} /><span className="text-sm">Completed task earnings</span></div><p className="mt-4 text-4xl font-semibold">{formatNaira(total)}</p><p className="mt-2 text-xs text-white/65">Taskers receive the full agreed task price. Erranders commission is paid separately by customers.</p></section><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><p className="text-sm text-[#737B73]">Customer-confirmed jobs</p><p className="mt-3 text-2xl font-semibold">{completed.length + completedBookings.length}</p></div><div className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><p className="text-sm text-[#737B73]">Value of active jobs</p><p className="mt-3 text-2xl font-semibold">{formatNaira(pending)}</p></div></div><div className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex items-center gap-2"><BadgeCheck className="text-[#78916A]" size={19} /><h2 className="font-semibold">Payout eligibility</h2></div><p className="mt-2 text-sm leading-6 text-[#737B73]">Completed tasks are counted after customer confirmation. Real payouts will be enabled when the payment backend is connected.</p></div></div></DashboardLayout>
}


type TaskerApplicationStatus = 'Pending' | 'Approved' | 'Rejected'

type StudentTaskerApplication = {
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
  status: TaskerApplicationStatus
  idPhotoDataUrl?: string
}

const taskerApplicationKey = 'erranders-demo-tasker-application'
const taskerVerificationStatusKey = 'erranders-demo-tasker-verification-status'

function readTaskerApplication(userId: string): StudentTaskerApplication | null {
  return readList<StudentTaskerApplication>(STORAGE.taskerApplications).find((item) => item.userId === userId) || null
}

export function TaskerVerificationApplicationPage() {
  const { user } = useAuth()
  const [existing, setExisting] = useState<StudentTaskerApplication | null>(() => readTaskerApplication(user?.id || 'demo-tasker'))
  const [department, setDepartment] = useState('')
  const [level, setLevel] = useState('200 Level')
  const [studentId, setStudentId] = useState('')
  const [idPhotoDataUrl, setIdPhotoDataUrl] = useState('')
  const [areas, setAreas] = useState<string[]>([])
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const availableAreas = [...FUTO_AREAS]

  const toggleArea = (area: string) => {
    setAreas((current) => current.includes(area) ? current.filter((item) => item !== area) : [...current, area])
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!department.trim() || !studentId.trim() || !idPhotoDataUrl || areas.length === 0) {
      setError('Complete your department, student ID, upload your student ID image and select at least one service area.')
      return
    }
    const application: StudentTaskerApplication = {
      id: Date.now(),
      userId: user?.id || 'demo-tasker',
      name: user?.name || 'Demo Tasker',
      email: user?.email || 'tasker@erranders.demo',
      department: department.trim(),
      level,
      studentId: studentId.trim(),
      idPhotoDataUrl,
      institution: 'Federal University of Technology, Owerri',
      areas,
      submitted: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending',
    }
    const applications = readList<StudentTaskerApplication>(STORAGE.taskerApplications)
    writeList(STORAGE.taskerApplications, [...applications.filter((item) => item.userId !== application.userId), application])
    localStorage.setItem(taskerApplicationKey, JSON.stringify(application))
    localStorage.setItem(taskerVerificationStatusKey, 'Pending')
    const trust = getTaskerTrust(application.userId)
    saveTaskerTrust({ ...trust, studentStatus: 'Pending', serviceAreas: areas })
    setExisting(application)
    setSubmitted(true)
    setError('')
  }

  return (
    <DashboardLayout title="Tasker verification" description="Submit your student details for review before accepting errands.">
      <div className="mx-auto max-w-3xl space-y-5">
        <DemoNotice>This application is stored in this browser for the demo. Document verification and admin review are not connected to a live service.</DemoNotice>
        {existing ? (
          <section className="rounded-2xl border border-[#DFE2D9] bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-[#E8EBE2] p-3 text-[#31545A]"><ShieldCheck size={24} /></div>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">Your application has been submitted</h2>
                <p className="mt-1 text-sm leading-6 text-[#737B73]">Your student identity details are awaiting administrator review. Approval allows you to apply for errands; the separate Verified Tasker badge is awarded manually based on proven service quality.</p>
                <span className={'mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ' + (existing.status === 'Approved' ? 'bg-green-50 text-green-700' : existing.status === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700')}>{existing.status}</span>
              </div>
            </div>
            <div className="mt-6 grid gap-4 border-t border-[#EEF0EA] pt-5 sm:grid-cols-2">
              <div><p className="text-xs text-[#858C83]">Student name</p><p className="mt-1 text-sm font-semibold">{existing.name}</p></div>
              <div><p className="text-xs text-[#858C83]">Student ID</p><p className="mt-1 text-sm font-semibold">{existing.studentId}</p></div>
              <div><p className="text-xs text-[#858C83]">Department</p><p className="mt-1 text-sm font-semibold">{existing.department}</p></div>
              <div><p className="text-xs text-[#858C83]">Study level</p><p className="mt-1 text-sm font-semibold">{existing.level}</p></div>
              <div className="sm:col-span-2"><p className="text-xs text-[#858C83]">Service areas</p><p className="mt-1 text-sm font-semibold">{existing.areas.join(', ')}</p></div>
            </div>
            {existing.status === 'Rejected' && <div className="mt-5 rounded-xl bg-red-50 p-4"><p className="text-sm text-red-700">Your application was rejected. Review the information and contact the platform administrator if you need clarification.</p><button type="button" onClick={() => { localStorage.removeItem(taskerApplicationKey); localStorage.removeItem(taskerVerificationStatusKey); setExisting(null) }} className="mt-3 text-sm font-semibold text-[#31545A] underline">Start a new application</button></div>}
            {existing.status === 'Approved' && <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">You are approved as a tasker in this demo. You can now apply for available errands.</p>}
            <Link to="/tasker/opportunities" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white">View opportunities <ArrowRight size={16} /></Link>
          </section>
        ) : (
          <form onSubmit={submit} className="rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-8">
            <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[1.5px] text-[#78916A]">Student verification</p><h2 className="mt-2 text-xl font-semibold">Apply to become a tasker</h2><p className="mt-1 text-sm leading-6 text-[#737B73]">Provide accurate student information. Your application will be reviewed before you can accept errands.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Full name</span><input readOnly value={user?.name || ''} className="w-full rounded-xl border border-[#DFE2D9] bg-[#F5F5F0] px-4 py-3 text-sm text-[#737B73]" /></label>
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Institution</span><input readOnly value="Federal University of Technology, Owerri" className="w-full rounded-xl border border-[#DFE2D9] bg-[#F5F5F0] px-4 py-3 text-sm text-[#737B73]" /></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Department</span><input required value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="e.g. Computer Engineering" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Current level</span><select value={level} onChange={(event) => setLevel(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]">{['100 Level', '200 Level', '300 Level', '400 Level', '500 Level', 'Postgraduate'].map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Student registration number</span><input required value={studentId} onChange={(event) => setStudentId(event.target.value)} placeholder="e.g. FUTO/2023/12345" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /><span className="mt-1 block text-xs text-[#858C83]">Use the registration number shown on your student records.</span></label><label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Upload student ID card</span><input required type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!file.type.startsWith('image/') || file.size > 400 * 1024) { setError('Choose an image file up to 400KB.'); return } const reader = new FileReader(); reader.onload = () => { setIdPhotoDataUrl(String(reader.result)); setError('') }; reader.readAsDataURL(file) }} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{idPhotoDataUrl && <img src={idPhotoDataUrl} alt="Student ID preview" className="mt-3 max-h-48 rounded-xl border border-[#DFE2D9] object-contain" />}<span className="mt-1 block text-xs text-[#858C83]">Stored locally for this demo and shown to the administrator for review.</span></label>
            </div>
            <fieldset className="mt-6"><legend className="text-sm font-semibold">Areas you can serve</legend><p className="mt-1 text-xs text-[#858C83]">Select every area where you can reliably accept errands.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{availableAreas.map((area) => <label key={area} className="flex items-center gap-3 rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm"><input type="checkbox" checked={areas.includes(area)} onChange={() => toggleArea(area)} className="h-4 w-4 accent-[#31545A]" />{area}</label>)}</div></fieldset>
            <div className="mt-6 rounded-xl bg-[#F1F3EC] p-4"><h3 className="text-sm font-semibold text-[#31545A]">What happens next?</h3><ol className="mt-2 space-y-2 text-xs leading-5 text-[#65705F]"><li>1. Your student details are checked for completeness.</li><li>2. An administrator reviews your application and supporting student information.</li><li>3. Once approved, you can apply for errands. The special Verified Tasker badge is awarded separately by Erranders after reviewing your service quality.</li></ol></div>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
            <button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white">Submit application <ArrowRight size={16} /></button>
            {submitted && <p role="status" className="mt-3 text-sm font-semibold text-[#52664C]">Application submitted.</p>}
          </form>
        )}
      </div>
    </DashboardLayout>
  )
}


type BusinessApplicationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Needs information' | 'Appeal pending'
type BusinessReviewEvent = { action: string; note: string; actor: string; at: string }
type BusinessVerificationApplication = {
  reviewNote?: string
  appealNote?: string
  reviewHistory?: BusinessReviewEvent[]
  id: number
  userId: string
  name: string
  owner: string
  ownerLegalName: string
  email: string
  phone: string
  type: 'Product Vendor' | 'Service Provider' | 'Hybrid'
  description: string
  location: string
  coverage: string[]
  registrationType: 'CAC registered' | 'Unregistered / informal business'
  registrationNumber?: string
  identityDocumentType: string
  identityDocumentDataUrl: string
  businessEvidenceDataUrl: string
  addressProofDataUrl: string
  declarationsConfirmed: boolean
  guarantorFullName: string
  guarantorPhone: string
  guarantorAddress: string
  guarantorRelationship: string
  guarantorIdentityType: string
  guarantorIdentityDataUrl: string
  guarantorConsentConfirmed: boolean
  submitted: string
  status: BusinessApplicationStatus
}

const businessApplicationKey = 'erranders-demo-business-application'
const businessVerificationStatusKey = 'erranders-demo-business-verification-status'

function readBusinessApplication(userId: string): BusinessVerificationApplication | null {
  return readList<BusinessVerificationApplication>(STORAGE.businessApplications).find((item) => item.userId === userId) || null
}

export function BusinessVerificationApplicationPage() {
  const { user } = useAuth()
  const [existing, setExisting] = useState<BusinessVerificationApplication | null>(() => readBusinessApplication(user?.id || 'demo-business'))
  const [previousApplication, setPreviousApplication] = useState<BusinessVerificationApplication | null>(null)
  const [businessName, setBusinessName] = useState('')
  const [type, setType] = useState<BusinessVerificationApplication['type']>('Product Vendor')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('Eziobodo')
  const [coverage, setCoverage] = useState<string[]>([])
  const [ownerLegalName, setOwnerLegalName] = useState(user?.name || '')
  const [phone, setPhone] = useState('')
  const [registrationType, setRegistrationType] = useState<BusinessVerificationApplication['registrationType']>('Unregistered / informal business')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [identityDocumentType, setIdentityDocumentType] = useState('National ID / NIN slip')
  const [identityDocumentDataUrl, setIdentityDocumentDataUrl] = useState('')
  const [businessEvidenceDataUrl, setBusinessEvidenceDataUrl] = useState('')
  const [addressProofDataUrl, setAddressProofDataUrl] = useState('')
  const [declarationsConfirmed, setDeclarationsConfirmed] = useState(false)
  const [guarantorFullName, setGuarantorFullName] = useState('')
  const [guarantorPhone, setGuarantorPhone] = useState('')
  const [guarantorAddress, setGuarantorAddress] = useState('')
  const [guarantorRelationship, setGuarantorRelationship] = useState('')
  const [guarantorIdentityType, setGuarantorIdentityType] = useState('National ID / NIN slip')
  const [guarantorIdentityDataUrl, setGuarantorIdentityDataUrl] = useState('')
  const [guarantorConsentConfirmed, setGuarantorConsentConfirmed] = useState(false)
  const [error, setError] = useState('')
  const [appealNote, setAppealNote] = useState('')
  const [reverificationNote, setReverificationNote] = useState('')

  const areas = [...BUSINESS_AREAS, 'Online only']
  const readEvidence = (file: File | undefined, setter: (value: string) => void) => {
    if (!file) return
    if (!(file.type.startsWith('image/') || file.type === 'application/pdf') || file.size > 400 * 1024) {
      setError('Upload an image or PDF no larger than 400KB. Use sample documents only in this demo.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => { setter(String(reader.result)); setError('') }
    reader.onerror = () => setError('The selected file could not be read.')
    reader.readAsDataURL(file)
  }
  const toggleArea = (area: string) => setCoverage((current) => current.includes(area) ? current.filter((item) => item !== area) : [...current, area])
  const loadApplicationForEditing = (application: BusinessVerificationApplication) => {
    setBusinessName(application.name); setType(application.type); setDescription(application.description); setLocation(application.location); setCoverage(application.coverage); setOwnerLegalName(application.ownerLegalName); setPhone(application.phone); setRegistrationType(application.registrationType); setRegistrationNumber(application.registrationNumber || ''); setIdentityDocumentType(application.identityDocumentType); setIdentityDocumentDataUrl(application.identityDocumentDataUrl); setBusinessEvidenceDataUrl(application.businessEvidenceDataUrl); setAddressProofDataUrl(application.addressProofDataUrl); setDeclarationsConfirmed(application.declarationsConfirmed); setGuarantorFullName(application.guarantorFullName); setGuarantorPhone(application.guarantorPhone); setGuarantorAddress(application.guarantorAddress); setGuarantorRelationship(application.guarantorRelationship); setGuarantorIdentityType(application.guarantorIdentityType); setGuarantorIdentityDataUrl(application.guarantorIdentityDataUrl); setGuarantorConsentConfirmed(application.guarantorConsentConfirmed); setPreviousApplication(application); setExisting(null); setError('')
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!businessName.trim() || !description.trim() || !ownerLegalName.trim() || !phone.trim() || (!location && coverage.length === 0)) {
      setError('Complete the business, owner, contact and location details.')
      return
    }
    if (!identityDocumentDataUrl || !businessEvidenceDataUrl || !addressProofDataUrl) {
      setError('Upload an owner identity document, business evidence and proof of business address.')
      return
    }
    if (registrationType === 'CAC registered' && !registrationNumber.trim()) {
      setError('Enter the CAC registration number or choose the unregistered business option.')
      return
    }
    if (!declarationsConfirmed) {
      setError('Confirm that the information and documents are accurate before submitting.')
      return
    }
    if (!guarantorFullName.trim() || !guarantorPhone.trim() || !guarantorAddress.trim() || !guarantorRelationship.trim() || !guarantorIdentityDataUrl) {
      setError('Complete the guarantor details and attach the guarantor identity document.')
      return
    }
    if (!guarantorConsentConfirmed) {
      setError('Confirm that the guarantor has given permission to act as your guarantor and share their details.')
      return
    }
    const application: BusinessVerificationApplication = {
      id: Date.now(),
      userId: user?.id || 'demo-business',
      name: businessName.trim(),
      owner: user?.name || 'Demo Business Owner',
      ownerLegalName: ownerLegalName.trim(),
      email: user?.email || 'business@erranders.demo',
      phone: phone.trim(),
      type,
      description: description.trim(),
      location,
      coverage,
      registrationType,
      registrationNumber: registrationType === 'CAC registered' ? registrationNumber.trim() : undefined,
      identityDocumentType,
      identityDocumentDataUrl,
      businessEvidenceDataUrl,
      addressProofDataUrl,
      declarationsConfirmed,
      guarantorFullName: guarantorFullName.trim(),
      guarantorPhone: guarantorPhone.trim(),
      guarantorAddress: guarantorAddress.trim(),
      guarantorRelationship: guarantorRelationship.trim(),
      guarantorIdentityType,
      guarantorIdentityDataUrl,
      guarantorConsentConfirmed,
      submitted: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending',
      reviewNote: undefined,
      appealNote: undefined,
      reviewHistory: [...(previousApplication?.reviewHistory || []), { action: previousApplication ? 'Resubmitted' : 'Submitted', note: previousApplication?.reviewNote || 'Application submitted for review.', actor: 'Business owner', at: new Date().toISOString() }],
    }
    const applications = readList<BusinessVerificationApplication>(STORAGE.businessApplications)
    writeList(STORAGE.businessApplications, [...applications.filter((item) => item.userId !== application.userId), application])
    localStorage.setItem(businessApplicationKey, JSON.stringify(application))
    localStorage.setItem(businessVerificationStatusKey, 'Pending')
    const currentBusinesses = getBusinesses()
    const existingBusiness = currentBusinesses.find((item) => item.ownerId === application.userId)
    const businessRecord: BusinessRecord = { id: existingBusiness?.id || 'business-' + application.userId, ownerId: application.userId, name: application.name, category: type === 'Product Vendor' ? 'Products' : type === 'Service Provider' ? 'Services' : 'Products & services', type, description: application.description, primaryLocation: coverage.includes('Online only') ? 'Online' : location, serviceAreas: coverage.filter((area) => area !== 'Online only'), onlineOnly: coverage.includes('Online only'), phone: existingBusiness?.phone, whatsapp: existingBusiness?.whatsapp, openingHours: existingBusiness?.openingHours, logoDataUrl: existingBusiness?.logoDataUrl, coverImageDataUrl: existingBusiness?.coverImageDataUrl, verified: false, reviewStatus: 'Pending', featured: false, products: existingBusiness?.products || [] }
    saveBusinesses([...currentBusinesses.filter((item) => item.ownerId !== application.userId), businessRecord])
    setExisting(application)
    setPreviousApplication(null)
    setError('')
  }

  return (
    <DashboardLayout title="Business verification" description="Submit your business details for administrator review.">
      <div className="mx-auto max-w-3xl space-y-5">
        <DemoNotice>Demo only: uploaded files are stored in this browser's local storage and are not securely transmitted. Use dummy/sample documents only — never upload real identity documents until secure backend storage and access controls are implemented.</DemoNotice>
        {existing ? (
          <section className="rounded-2xl border border-[#DFE2D9] bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4"><div className="rounded-xl bg-[#E8EBE2] p-3 text-[#31545A]"><Store size={23} /></div><div><h2 className="font-semibold">Business application submitted</h2><p className="mt-1 text-sm leading-6 text-[#737B73]">Your storefront must be approved before it can be listed publicly.</p><span className={'mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ' + (existing.status === 'Approved' ? 'bg-green-50 text-green-700' : existing.status === 'Rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700')}>{existing.status}</span></div></div>
            <div className="mt-6 grid gap-4 border-t border-[#EEF0EA] pt-5 sm:grid-cols-2"><div><p className="text-xs text-[#858C83]">Business name</p><p className="mt-1 text-sm font-semibold">{existing.name}</p></div><div><p className="text-xs text-[#858C83]">Business type</p><p className="mt-1 text-sm font-semibold">{existing.type}</p></div><div><p className="text-xs text-[#858C83]">Owner</p><p className="mt-1 text-sm font-semibold">{existing.owner}</p></div><div><p className="text-xs text-[#858C83]">Primary location</p><p className="mt-1 text-sm font-semibold">{existing.location}</p></div><div className="sm:col-span-2"><p className="text-xs text-[#858C83]">Service coverage</p><p className="mt-1 text-sm font-semibold">{existing.coverage.join(', ')}</p></div></div>
            {existing.reviewNote && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">Admin feedback</p><p className="mt-1 whitespace-pre-wrap text-sm text-amber-800">{existing.reviewNote}</p></div>}
            {existing.status === 'Approved' && <div className="mt-5 rounded-xl bg-green-50 p-4"><p className="text-sm text-green-700">Your business is approved in this demo.</p><label className="mt-3 block text-sm font-semibold text-green-900">Reason for re-verification<textarea value={reverificationNote} onChange={(event) => setReverificationNote(event.target.value)} rows={2} maxLength={500} className="mt-2 w-full rounded-lg border border-green-200 bg-white p-3 text-sm text-gray-800" /></label><button type="button" disabled={!reverificationNote.trim()} onClick={() => { const updated = { ...existing, status: 'Pending' as const, reviewNote: undefined, reviewHistory: [...(existing.reviewHistory || []), { action: 'Re-verification requested', note: reverificationNote.trim(), actor: 'Business owner', at: new Date().toISOString() }] }; const all = readList<BusinessVerificationApplication>(STORAGE.businessApplications); writeList(STORAGE.businessApplications, all.map((item) => item.userId === updated.userId ? updated : item)); localStorage.setItem(businessApplicationKey, JSON.stringify(updated)); localStorage.setItem(businessVerificationStatusKey, 'Pending'); saveBusinesses(getBusinesses().map((item) => item.ownerId === updated.userId ? { ...item, verified: false, reviewStatus: 'Pending' } : item)); setExisting(updated); setReverificationNote('') }} className="mt-3 rounded-lg bg-[#31545A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Request re-verification</button></div>}
            {existing.status === 'Needs information' && <div className="mt-5 rounded-xl bg-amber-50 p-4"><p className="text-sm text-amber-900">The admin needs additional information. Update your application and submit it again.</p><button type="button" onClick={() => loadApplicationForEditing(existing)} className="mt-3 rounded-lg bg-[#31545A] px-4 py-2 text-sm font-semibold text-white">Update application</button></div>}
            {existing.status === 'Rejected' && <div className="mt-5 rounded-xl bg-red-50 p-4"><p className="text-sm text-red-700">Your application was rejected. You may appeal the decision or submit a corrected application.</p><textarea value={appealNote} onChange={(event) => setAppealNote(event.target.value)} rows={3} maxLength={1000} placeholder="Explain why this decision should be reviewed." className="mt-3 w-full rounded-lg border border-red-200 bg-white p-3 text-sm text-gray-800" /><button type="button" disabled={!appealNote.trim()} onClick={() => { const updated = { ...existing, status: 'Appeal pending' as const, appealNote: appealNote.trim(), reviewHistory: [...(existing.reviewHistory || []), { action: 'Appeal submitted', note: appealNote.trim(), actor: 'Business owner', at: new Date().toISOString() }] }; const all = readList<BusinessVerificationApplication>(STORAGE.businessApplications); writeList(STORAGE.businessApplications, all.map((item) => item.userId === updated.userId ? updated : item)); localStorage.setItem(businessApplicationKey, JSON.stringify(updated)); setExisting(updated); setAppealNote('') }} className="mt-3 rounded-lg bg-[#31545A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Submit appeal</button><button type="button" onClick={() => loadApplicationForEditing(existing)} className="ml-4 mt-3 text-sm font-semibold text-[#31545A] underline">Submit corrected application</button></div>}{existing.reviewHistory && existing.reviewHistory.length > 0 && <div className="mt-5 border-t border-[#EEF0EA] pt-4"><h3 className="text-sm font-semibold">Application history</h3><ol className="mt-3 space-y-3">{existing.reviewHistory.slice().reverse().map((event, index) => <li key={index} className="border-l-2 border-[#B6C98A] pl-3"><p className="text-sm font-semibold">{event.action}</p><p className="mt-1 whitespace-pre-wrap text-xs text-[#65705F]">{event.note}</p><p className="mt-1 text-[11px] text-[#858C83]">{event.actor} · {new Date(event.at).toLocaleString()}</p></li>)}</ol></div>}
            <Link to="/business/storefront" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white">Manage storefront <ArrowRight size={16} /></Link>
          </section>
        ) : (
          <form onSubmit={submit} className="rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-8">
            <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[1.5px] text-[#78916A]">Business onboarding</p><h2 className="mt-2 text-xl font-semibold">Business owner verification</h2><p className="mt-1 text-sm leading-6 text-[#737B73]">Erranders checks the owner's identity, business evidence and operating address before approving a public storefront.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Owner's full legal name</span><input required maxLength={100} value={ownerLegalName} onChange={(event) => setOwnerLegalName(event.target.value)} autoComplete="name" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Owner's phone number</span><input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="e.g. 080..." autoComplete="tel" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Business registration</span><select value={registrationType} onChange={(event) => setRegistrationType(event.target.value as BusinessVerificationApplication['registrationType'])} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]"><option>Unregistered / informal business</option><option>CAC registered</option></select></label>
              {registrationType === 'CAC registered' && <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">CAC registration number</span><input required value={registrationNumber} onChange={(event) => setRegistrationNumber(event.target.value)} maxLength={40} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>}
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">Business name</span><input required maxLength={80} value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Your registered or trading name" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Business type</span><select value={type} onChange={(event) => setType(event.target.value as BusinessVerificationApplication['type'])} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]"><option>Product Vendor</option><option>Service Provider</option><option>Hybrid</option></select></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold">Primary location</span><select value={location} onChange={(event) => setLocation(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]"><option value="">Not specified</option>{areas.map((area) => <option key={area}>{area}</option>)}</select></label>
              <label className="block sm:col-span-2"><span className="mb-2 block text-sm font-semibold">What does your business offer?</span><textarea required rows={4} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe your products or services..." className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
            </div>
            <fieldset className="mt-6"><legend className="text-sm font-semibold">Areas you serve</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{areas.map((area) => <label key={area} className="flex items-center gap-3 rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm"><input type="checkbox" checked={coverage.includes(area)} onChange={() => toggleArea(area)} className="h-4 w-4 accent-[#31545A]" />{area}</label>)}</div></fieldset>
            <section className="mt-7 space-y-4 rounded-2xl border border-[#DFE2D9] p-5">
               <div><h3 className="text-sm font-semibold text-[#31545A]">Required verification evidence</h3><p className="mt-1 text-xs leading-5 text-[#65705F]">Provide clear, readable documents. Accepted formats: image or PDF, maximum 400KB each.</p></div>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Owner identity document</span><select value={identityDocumentType} onChange={(event) => setIdentityDocumentType(event.target.value)} className="mb-2 w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm"><option>National ID / NIN slip</option><option>Voter's card</option><option>Driver's licence</option><option>International passport</option></select><input required type="file" accept="image/*,application/pdf" onChange={(event) => readEvidence(event.target.files?.[0], setIdentityDocumentDataUrl)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{identityDocumentDataUrl && <span className="mt-1 block text-xs text-green-700">Identity document attached</span>}</label>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Proof that the business operates</span><p className="mb-2 text-xs text-[#858C83]">For example: a photo of your shop/signboard, workspace, products or completed work.</p><input required type="file" accept="image/*,application/pdf" onChange={(event) => readEvidence(event.target.files?.[0], setBusinessEvidenceDataUrl)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{businessEvidenceDataUrl && <span className="mt-1 block text-xs text-green-700">Business evidence attached</span>}</label>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Proof of business address</span><p className="mb-2 text-xs text-[#858C83]">For example: a recent utility bill, tenancy document or other document showing the operating address. Online-only businesses may provide a business platform/profile document.</p><input required type="file" accept="image/*,application/pdf" onChange={(event) => readEvidence(event.target.files?.[0], setAddressProofDataUrl)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{addressProofDataUrl && <span className="mt-1 block text-xs text-green-700">Address evidence attached</span>}</label>
               <label className="flex items-start gap-3 rounded-xl bg-[#F1F3EC] p-4 text-xs leading-5 text-[#65705F]"><input type="checkbox" checked={declarationsConfirmed} onChange={(event) => setDeclarationsConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-[#31545A]" /><span>I confirm that I own or am authorised to represent this business, the information is accurate, and I have permission to submit these documents.</span></label>
             </section>
             <section className="mt-7 space-y-4 rounded-2xl border border-[#DFE2D9] p-5">
               <div><h3 className="text-sm font-semibold text-[#31545A]">Guarantor details — required</h3><p className="mt-1 text-xs leading-5 text-[#65705F]">Provide an adult who knows you and can confirm your identity and business. Ask for their permission before sharing their details or ID document.</p></div>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Guarantor's full legal name</span><input required value={guarantorFullName} onChange={(event) => setGuarantorFullName(event.target.value)} maxLength={100} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm" /></label>
               <div className="grid gap-4 sm:grid-cols-2">
                 <label className="block"><span className="mb-2 block text-sm font-semibold">Phone number</span><input required type="tel" value={guarantorPhone} onChange={(event) => setGuarantorPhone(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm" /></label>
                 <label className="block"><span className="mb-2 block text-sm font-semibold">Relationship to you</span><input required value={guarantorRelationship} onChange={(event) => setGuarantorRelationship(event.target.value)} placeholder="e.g. Lecturer, employer, family friend" maxLength={80} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm" /></label>
               </div>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Guarantor's residential address</span><textarea required rows={2} value={guarantorAddress} onChange={(event) => setGuarantorAddress(event.target.value)} maxLength={300} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm" /></label>
               <label className="block"><span className="mb-2 block text-sm font-semibold">Guarantor's identity document</span><select value={guarantorIdentityType} onChange={(event) => setGuarantorIdentityType(event.target.value)} className="mb-2 w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm"><option>National ID / NIN slip</option><option>Voter's card</option><option>Driver's licence</option><option>International passport</option></select><input required type="file" accept="image/*,application/pdf" onChange={(event) => readEvidence(event.target.files?.[0], setGuarantorIdentityDataUrl)} className="w-full rounded-xl border border-[#DFE2D9] p-3 text-sm" />{guarantorIdentityDataUrl && <span className="mt-1 block text-xs text-green-700">Guarantor identity document attached</span>}</label>
               <label className="flex items-start gap-3 rounded-xl bg-[#F1F3EC] p-4 text-xs leading-5 text-[#65705F]"><input type="checkbox" checked={guarantorConsentConfirmed} onChange={(event) => setGuarantorConsentConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-[#31545A]" /><span>I confirm the guarantor has agreed to act as my guarantor and has authorised me to submit their contact details and identity document for verification.</span></label>
             </section>
             <div className="mt-6 rounded-xl bg-[#F1F3EC] p-4"><h3 className="text-sm font-semibold text-[#31545A]">What happens next?</h3><p className="mt-2 text-xs leading-5 text-[#65705F]">An administrator checks the owner's identity, business evidence, address, and guarantor details. Erranders may contact the owner or guarantor for confirmation. CAC registration is requested only where the business claims to be registered; informal businesses can still apply.</p></div>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
            <button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-5 py-3 text-sm font-semibold text-white">Submit for review <ArrowRight size={16} /></button>
          </form>
        )}
      </div>
    </DashboardLayout>
  )
}
