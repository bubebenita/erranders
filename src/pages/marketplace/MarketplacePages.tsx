import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  MapPin,
  Package,
  Plus,
  Search,
  Store,
} from 'lucide-react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'

type Business = {
  id: string
  name: string
  category: string
  location: string
  description: string
  initials: string
  accent: string
  featured: boolean
  services: { id: string; name: string; description: string; price: number }[]
}

export type Errand = {
  id: string
  title: string
  category: string
  description: string
  pickup: string
  destination: string
  price: number
  createdAt: string
  status: 'Open' | 'Assigned' | 'Completed'
}

const businesses: Business[] = [
  {
    id: 'campus-bites',
    name: 'Campus Bites',
    category: 'Food & drinks',
    location: 'Eziobodo',
    description: 'Fresh meals, snacks and everyday campus cravings.',
    initials: 'CB',
    accent: 'bg-[#EAD8C6] text-[#79543A]',
    featured: true,
    services: [
      { id: 'meal-1', name: 'Rice meal', description: 'A filling everyday meal.', price: 2500 },
      { id: 'meal-2', name: 'Small chops pack', description: 'Snacks for study breaks and hangouts.', price: 1800 },
      { id: 'meal-3', name: 'Fresh juice', description: 'A chilled fruit drink.', price: 1200 },
    ],
  },
  {
    id: 'the-beauty-edit',
    name: 'The Beauty Edit',
    category: 'Beauty & skincare',
    location: 'Umuchima',
    description: 'Beauty essentials, skincare and personal care finds.',
    initials: 'BE',
    accent: 'bg-[#E9DCE5] text-[#805A73]',
    featured: true,
    services: [
      { id: 'beauty-1', name: 'Skincare essentials', description: 'Everyday face and body care products.', price: 6500 },
      { id: 'beauty-2', name: 'Beauty accessories', description: 'Small beauty tools and accessories.', price: 2800 },
    ],
  },
  {
    id: 'fresh-finds',
    name: 'Fresh Finds',
    category: 'Food & groceries',
    location: 'FUTO',
    description: 'Groceries and useful everyday essentials.',
    initials: 'FF',
    accent: 'bg-[#DDE7D6] text-[#4F6A45]',
    featured: true,
    services: [
      { id: 'fresh-1', name: 'Mini grocery bundle', description: 'A useful starter pack of essentials.', price: 5000 },
      { id: 'fresh-2', name: 'Household essentials', description: 'Daily-use items for your room.', price: 3200 },
    ],
  },
  {
    id: 'neat-streak',
    name: 'Neat Streak Laundry',
    category: 'Laundry',
    location: 'NDDC Hostel',
    description: 'Laundry care and clothing services around campus.',
    initials: 'NS',
    accent: 'bg-[#D9E5E9] text-[#426674]',
    featured: false,
    services: [
      { id: 'laundry-1', name: 'Wash and fold', description: 'Laundry service for everyday clothing.', price: 2500 },
      { id: 'laundry-2', name: 'Ironing', description: 'Neatly pressed clothes.', price: 1200 },
    ],
  },
  {
    id: 'campus-glow',
    name: 'Campus Glow Studio',
    category: 'Beauty services',
    location: 'Hostel B',
    description: 'Simple beauty and grooming services for students.',
    initials: 'CG',
    accent: 'bg-[#E8DFD2] text-[#786044]',
    featured: false,
    services: [
      { id: 'glow-1', name: 'Basic manicure', description: 'A neat, simple manicure.', price: 3000 },
      { id: 'glow-2', name: 'Makeup session', description: 'Soft glam for an occasion.', price: 7000 },
    ],
  },
  {
    id: 'thread-and-tone',
    name: 'Thread & Tone',
    category: 'Fashion & accessories',
    location: 'Umuchima',
    description: 'Everyday fashion pieces and accessories.',
    initials: 'TT',
    accent: 'bg-[#E4DFD4] text-[#675D48]',
    featured: false,
    services: [
      { id: 'thread-1', name: 'Accessories', description: 'Simple accessories and add-ons.', price: 2200 },
      { id: 'thread-2', name: 'Clothing alterations', description: 'Basic clothing adjustments.', price: 3500 },
    ],
  },
]

const sampleErrands: Errand[] = [
  {
    id: 'ERR-1001',
    title: 'Pick up groceries from Eziobodo market',
    category: 'Shopping',
    description: 'Get a few groceries and bring them to my hostel. I will share the list after accepting.',
    pickup: 'Eziobodo Market',
    destination: 'Hostel B',
    price: 1800,
    createdAt: 'Today',
    status: 'Open',
  },
  {
    id: 'ERR-1002',
    title: 'Collect a parcel',
    category: 'Pickup & delivery',
    description: 'Pick up a small parcel and deliver it safely.',
    pickup: 'Campus Gate',
    destination: 'NDDC Hostel',
    price: 1500,
    createdAt: 'Today',
    status: 'Open',
  },
  {
    id: 'ERR-1003',
    title: 'Drop clothes at the laundry',
    category: 'Laundry',
    description: 'Take a bag of clothes to the laundry shop.',
    pickup: 'Tetfund Boys',
    destination: 'Eziobodo',
    price: 1200,
    createdAt: 'Yesterday',
    status: 'Open',
  },
]

const categories = ['All categories', 'Food & drinks', 'Food & groceries', 'Beauty & skincare', 'Fashion & accessories', 'Laundry', 'Beauty services', 'Shopping', 'Pickup & delivery']
const areas = ['All FUTO areas', 'Eziobodo', 'Umuchima', 'NDDC Hostel', 'Tetfund Boys', 'Tetfund Girls', 'Hostel A', 'Hostel B', 'Hostel C', 'Inside School', 'FUTO']

function readStoredErrands(): Errand[] {
  try {
    const value = localStorage.getItem('erranders-demo-errands')
    const parsed: unknown = value ? JSON.parse(value) : []
    return Array.isArray(parsed) ? parsed as Errand[] : []
  } catch {
    return []
  }
}

function money(value: number) {
  return '₦' + value.toLocaleString('en-NG')
}

function DemoNotice({ children }: { children: string }) {
  return (
    <div className="rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-xs leading-5 text-[#737B73]">
      <span className="font-semibold text-[#31545A]">Demo mode.</span> {children}
    </div>
  )
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-7">
      <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#78916A]">{eyebrow}</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#252925] sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737B73]">{description}</p>
    </div>
  )
}

export function MarketplacePage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All categories')
  const [area, setArea] = useState('All FUTO areas')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return businesses.filter((business) => {
      const matchesSearch = !query || [business.name, business.category, business.description, business.location].some((item) => item.toLowerCase().includes(query))
      const matchesCategory = category === 'All categories' || business.category === category
      const matchesArea = area === 'All FUTO areas' || business.location === area || (area === 'FUTO' && business.location === 'FUTO')
      return matchesSearch && matchesCategory && matchesArea
    })
  }, [search, category, area])

  return (
    <main className="min-h-screen bg-[#F5F5F0] text-[#252925]">
      <header className="border-b border-[#DFE2D9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="text-2xl font-bold tracking-tight">erranders<span className="text-[#78916A]">.</span></Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-[#31545A]">Log in</Link>
            <Link to="/signup" className="rounded-lg bg-[#31545A] px-4 py-2.5 text-sm font-semibold text-white">Get started</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <PageHeading eyebrow="The Erranders marketplace" title="Find your next campus favourite." description="Explore student-friendly businesses around FUTO, discover what they offer and open a storefront to see the details." />
        <DemoNotice>These businesses and listings are sample content for the frontend preview.</DemoNotice>

        <section className="mt-7 rounded-2xl bg-[#31545A] p-6 text-white sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-white/65">Discover nearby</p>
          <h2 className="mt-2 max-w-xl text-2xl font-semibold sm:text-3xl">Good finds, closer to campus.</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">Food, personal care, laundry, fashion and useful everyday services from local businesses.</p>
        </section>

        <section className="mt-7 grid gap-3 rounded-2xl border border-[#DFE2D9] bg-white p-4 md:grid-cols-[1.5fr_1fr_1fr] md:p-5">
          <label className="relative block">
            <span className="sr-only">Search businesses</span>
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899188]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search businesses or services..." className="w-full rounded-xl border border-[#DFE2D9] bg-[#FAFAF7] py-3 pl-10 pr-4 text-sm text-[#252925] outline-none focus:border-[#78916A]" />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-[#FAFAF7] px-3 py-3 text-sm text-[#252925] outline-none focus:border-[#78916A]">
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by location</span>
            <select value={area} onChange={(event) => setArea(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-[#FAFAF7] px-3 py-3 text-sm text-[#252925] outline-none focus:border-[#78916A]">
              {areas.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </section>

        <div className="mt-9 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Businesses to explore</h2>
            <p className="mt-1 text-sm text-[#858C83]">{filtered.length} businesses found</p>
          </div>
          <Link to="/login" className="hidden items-center gap-2 text-sm font-semibold text-[#31545A] sm:inline-flex">List your business <ArrowUpRight size={16} /></Link>
        </div>

        {filtered.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((business) => (
              <article key={business.id} className="group overflow-hidden rounded-2xl border border-[#DFE2D9] bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#252925]/5">
                <div className="flex h-40 items-end justify-between bg-[#E8EBE2] p-5">
                  <div className={"flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold " + business.accent}>{business.initials}</div>
                  {business.featured && <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#52664C]">Featured</span>}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#78916A]">{business.category}</p>
                    <span className="inline-flex items-center gap-1 text-xs text-[#858C83]"><MapPin size={13} />{business.location}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold">{business.name}</h3>
                  <p className="mt-2 min-h-10 text-sm leading-5 text-[#737B73]">{business.description}</p>
                  <Link to={"/business/" + business.id} className="mt-5 inline-flex w-full items-center justify-between rounded-xl bg-[#F1F3EC] px-4 py-3 text-sm font-semibold text-[#31545A] transition group-hover:bg-[#E8EBE2]">
                    Visit storefront <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-[#C9D0C4] bg-white px-6 py-14 text-center">
            <Store className="mx-auto text-[#78916A]" size={28} />
            <h3 className="mt-3 font-semibold">No businesses match those filters</h3>
            <p className="mt-1 text-sm text-[#858C83]">Try another search term, category or location.</p>
            <button onClick={() => { setSearch(''); setCategory('All categories'); setArea('All FUTO areas') }} className="mt-4 text-sm font-semibold text-[#31545A] underline">Clear filters</button>
          </div>
        )}
      </div>
    </main>
  )
}

export function BusinessStorefrontPage() {
  const { id } = useParams()
  const business = businesses.find((item) => item.id === id)

  if (!business) {
    return (
      <main className="min-h-screen bg-[#F5F5F0] px-5 py-16 text-center text-[#252925]">
        <Store className="mx-auto text-[#78916A]" size={34} />
        <h1 className="mt-4 text-2xl font-semibold">Storefront not found</h1>
        <p className="mt-2 text-sm text-[#737B73]">This demo business may have been moved or is unavailable.</p>
        <Link to="/marketplace" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#31545A]"><ArrowLeft size={16} /> Back to marketplace</Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5F5F0] text-[#252925]">
      <header className="border-b border-[#DFE2D9] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-semibold text-[#31545A]"><ArrowLeft size={17} /> Marketplace</Link>
          <Link to="/login" className="text-sm font-semibold text-[#31545A]">Log in</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8">
        <DemoNotice>This is a sample storefront. Service requests are not sent to a live business yet.</DemoNotice>
        <section className="mt-5 overflow-hidden rounded-3xl bg-[#31545A] p-7 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">{business.category}</span>
              <div className="mt-5 flex items-center gap-4">
                <div className={"flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold " + business.accent}>{business.initials}</div>
                <div>
                  <h1 className="text-2xl font-semibold sm:text-3xl">{business.name}</h1>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-white/70"><MapPin size={15} />{business.location}, FUTO</p>
                </div>
              </div>
              <p className="mt-5 max-w-xl text-sm leading-6 text-white/75">{business.description}</p>
            </div>
            <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B6C98A] px-5 py-3 text-sm font-semibold text-[#252925]">Contact business <ArrowUpRight size={16} /></Link>
          </div>
        </section>
        <div className="mt-9 flex items-end justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[1.6px] text-[#78916A]">What they offer</p><h2 className="mt-2 text-2xl font-semibold">Services & products</h2></div>
          <span className="text-sm text-[#858C83]">{business.services.length} listings</span>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {business.services.map((service) => (
            <article key={service.id} className="flex flex-col justify-between gap-5 rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold">{service.name}</h3>
                <p className="mt-1 text-sm text-[#737B73]">{service.description}</p>
                <p className="mt-3 text-lg font-semibold text-[#31545A]">{money(service.price)}</p>
              </div>
              <Link to="/login" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E8EBE2] px-4 py-3 text-sm font-semibold text-[#31545A]">Request <ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}

export function PostErrandPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Shopping')
  const [description, setDescription] = useState('')
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
  const [price, setPrice] = useState('1500')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amount = Number(price)
    if (!title.trim() || !description.trim() || !pickup.trim() || !destination.trim() || !Number.isFinite(amount) || amount < 100) {
      setError('Complete all fields and enter a proposed price of at least ₦100.')
      return
    }
    const newErrand: Errand = {
      id: 'ERR-' + Date.now().toString().slice(-7),
      title: title.trim(),
      category,
      description: description.trim(),
      pickup: pickup.trim(),
      destination: destination.trim(),
      price: amount,
      createdAt: 'Just now',
      status: 'Open',
    }
    const current = readStoredErrands()
    localStorage.setItem('erranders-demo-errands', JSON.stringify([newErrand, ...current]))
    navigate('/dashboard/errands')
  }

  return (
    <DashboardLayout title="Post an errand" description="Tell nearby taskers what you need help with.">
      <div className="mx-auto max-w-3xl space-y-5">
        <DemoNotice>Your errand will be saved in this browser for the demo. It will not be published to real taskers.</DemoNotice>
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-[#DFE2D9] bg-white p-5 sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#78916A]">New request</p>
            <h2 className="mt-2 text-xl font-semibold">What do you need done?</h2>
            <p className="mt-1 text-sm text-[#858C83]">Be clear about the task, locations and amount you are proposing.</p>
          </div>
          <label className="block"><span className="mb-2 block text-sm font-semibold">Errand title</span><input required maxLength={90} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Pick up food from the cafeteria" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#78916A]">{['Shopping', 'Food pickup', 'Pickup & delivery', 'Laundry', 'Academic support', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold">Task description</span><textarea required rows={4} maxLength={700} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add instructions, timing or anything the tasker should know..." className="w-full resize-y rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-2 block text-sm font-semibold">Pickup location</span><input required value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="e.g. Eziobodo market" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold">Destination</span><input required value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="e.g. Hostel B" className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /></label>
          </div>
          <label className="block"><span className="mb-2 block text-sm font-semibold">Your proposed tasker fee (₦)</span><input required type="number" min="100" step="50" value={price} onChange={(event) => setPrice(event.target.value)} className="w-full rounded-xl border border-[#DFE2D9] px-4 py-3 text-sm outline-none focus:border-[#78916A]" /><span className="mt-1 block text-xs text-[#858C83]">You propose the price. The final amount can be agreed before a task is accepted.</span></label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <div className="flex flex-col-reverse gap-3 border-t border-[#EEF0EA] pt-5 sm:flex-row sm:justify-between">
            <Link to="/dashboard" className="inline-flex items-center justify-center rounded-xl border border-[#DFE2D9] px-5 py-3 text-sm font-semibold text-[#526052]">Cancel</Link>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#31545A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#244248]">Post errand <ArrowRight size={16} /></button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}

export function CustomerErrandsPage() {
  const [errands, setErrands] = useState<Errand[]>(readStoredErrands)
  const [filter, setFilter] = useState('All')

  const visible = errands.filter((item) => filter === 'All' || item.status === filter)

  return (
    <DashboardLayout title="My errands" description="Keep track of the errands you have posted.">
      <div className="space-y-5">
        <DemoNotice>Only errands posted from this browser are stored here. This is not synced to a live account.</DemoNotice>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'Open', 'Assigned', 'Completed'].map((item) => <button key={item} onClick={() => setFilter(item)} className={"rounded-full px-4 py-2 text-xs font-semibold " + (filter === item ? 'bg-[#31545A] text-white' : 'bg-white text-[#737B73]')}>{item}</button>)}
          </div>
          <Link to="/dashboard/post-errand" className="inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-4 py-3 text-sm font-semibold text-white"><Plus size={16} /> Post errand</Link>
        </div>
        {visible.length ? <div className="space-y-3">{visible.map((item) => (
          <article key={item.id} className="rounded-2xl border border-[#DFE2D9] bg-white p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#E8EBE2] px-3 py-1 text-xs font-semibold text-[#52664C]">{item.category}</span><span className="text-xs text-[#858C83]">{item.id}</span></div><h3 className="mt-3 font-semibold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-[#737B73]">{item.description}</p><p className="mt-3 inline-flex items-center gap-2 text-xs text-[#858C83]"><MapPin size={14} />{item.pickup} <ArrowRight size={13} /> {item.destination}</p></div>
              <div className="shrink-0 sm:text-right"><p className="text-lg font-semibold text-[#31545A]">{money(item.price)}</p><span className="mt-2 inline-flex rounded-full bg-[#F5EEDB] px-3 py-1 text-xs font-semibold text-[#92712F]">{item.status}</span><p className="mt-2 text-xs text-[#858C83]">{item.createdAt}</p></div>
            </div>
          </article>
        ))}</div> : <div className="rounded-2xl border border-dashed border-[#C9D0C4] bg-white px-6 py-14 text-center"><Package className="mx-auto text-[#78916A]" size={30} /><h3 className="mt-3 font-semibold">No errands in this view</h3><p className="mt-1 text-sm text-[#858C83]">Post an errand and it will appear here.</p><Link to="/dashboard/post-errand" className="mt-4 inline-flex rounded-xl bg-[#31545A] px-4 py-2.5 text-sm font-semibold text-white">Post your first errand</Link></div>}
      </div>
    </DashboardLayout>
  )
}

export function TaskerOpportunitiesPage() {
  const isVerified = localStorage.getItem('erranders-demo-tasker-verification-status') === 'Approved'
  const [errands] = useState<Errand[]>(() => [...readStoredErrands(), ...sampleErrands])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('erranders-demo-applications') || '[]') as string[] } catch { return [] }
  })

  const visible = errands.filter((item) => {
    const query = search.trim().toLowerCase()
    return item.status === 'Open' && (category === 'All' || item.category === category) && (!query || [item.title, item.pickup, item.destination, item.description].some((value) => value.toLowerCase().includes(query)))
  })

  const apply = (id: string) => {
    if (applied.includes(id)) return
    const next = [...applied, id]
    setApplied(next)
    localStorage.setItem('erranders-demo-applications', JSON.stringify(next))
  }

  return (
    <DashboardLayout title="Errand opportunities" description="Find open errands around campus and apply to take them on.">
      <div className="space-y-5">
        <DemoNotice>These are sample opportunities and browser-only demo errands. Applying does not notify a real customer.</DemoNotice>
        {!isVerified && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
            <div><p className="text-sm font-semibold text-amber-900">Tasker verification required</p><p className="mt-1 text-xs leading-5 text-amber-800">You can browse opportunities, but you must be approved before applying for an errand.</p></div>
            <Link to="/tasker/verification" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#31545A] underline">Complete verification <ArrowUpRight size={15} /></Link>
          </div>
        )}
        <div className="grid gap-3 rounded-2xl border border-[#DFE2D9] bg-white p-4 sm:grid-cols-[1fr_220px]">
          <label className="relative"><span className="sr-only">Search opportunities</span><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899188]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search errands or locations..." className="w-full rounded-xl border border-[#DFE2D9] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#78916A]" /></label>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-[#DFE2D9] bg-white px-3 py-3 text-sm outline-none focus:border-[#78916A]"><option>All</option>{['Shopping', 'Pickup & delivery', 'Laundry', 'Food pickup', 'Other'].map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="flex items-center justify-between"><h2 className="font-semibold">Available errands</h2><span className="text-xs text-[#858C83]">{visible.length} open</span></div>
        {visible.length ? <div className="grid gap-4 lg:grid-cols-2">{visible.map((item) => (
          <article key={item.id} className="rounded-2xl border border-[#DFE2D9] bg-white p-5">
            <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#E8EBE2] px-3 py-1 text-xs font-semibold text-[#52664C]">{item.category}</span><span className="text-xs text-[#858C83]">{item.createdAt}</span></div>
            <h3 className="mt-4 font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#737B73]">{item.description}</p>
            <div className="mt-4 space-y-2 text-xs text-[#737B73]"><p className="flex items-center gap-2"><MapPin size={14} />Pickup: {item.pickup}</p><p className="flex items-center gap-2"><MapPin size={14} />Drop-off: {item.destination}</p></div>
            <div className="mt-5 flex items-center justify-between border-t border-[#EEF0EA] pt-4"><div><p className="text-[11px] text-[#858C83]">Proposed fee</p><p className="text-lg font-semibold text-[#31545A]">{money(item.price)}</p></div><button disabled={!isVerified || applied.includes(item.id)} onClick={() => apply(item.id)} className="rounded-xl bg-[#31545A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#244248] disabled:cursor-not-allowed disabled:bg-[#E8EBE2] disabled:text-[#52664C]">{applied.includes(item.id) ? 'Application sent' : isVerified ? 'Apply for errand' : 'Verification required'}</button></div>
          </article>
        ))}</div> : <div className="rounded-2xl border border-dashed border-[#C9D0C4] bg-white px-6 py-14 text-center"><Search className="mx-auto text-[#78916A]" size={28} /><h3 className="mt-3 font-semibold">No matching opportunities</h3><p className="mt-1 text-sm text-[#858C83]">Try a different category or search term.</p></div>}
      </div>
    </DashboardLayout>
  )
}

export function TaskerJobsPage() {
  const [appliedIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('erranders-demo-applications') || '[]') as string[] } catch { return [] }
  })
  const all = [...readStoredErrands(), ...sampleErrands]
  const jobs = all.filter((item) => appliedIds.includes(item.id))

  return (
    <DashboardLayout title="My jobs" description="Review the errands you have applied for.">
      <div className="space-y-5">
        <DemoNotice>Your applications are stored in this browser only. Real task assignment and customer communication will be connected later.</DemoNotice>
        {jobs.length ? jobs.map((item) => <article key={item.id} className="rounded-2xl border border-[#DFE2D9] bg-white p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row"><div><span className="rounded-full bg-[#F5EEDB] px-3 py-1 text-xs font-semibold text-[#92712F]">Application submitted</span><h3 className="mt-3 font-semibold">{item.title}</h3><p className="mt-1 text-sm text-[#737B73]">{item.pickup} to {item.destination}</p></div><p className="text-lg font-semibold text-[#31545A]">{money(item.price)}</p></div></article>) : <div className="rounded-2xl border border-dashed border-[#C9D0C4] bg-white px-6 py-14 text-center"><Clock3 className="mx-auto text-[#78916A]" size={30} /><h3 className="mt-3 font-semibold">No applications yet</h3><p className="mt-1 text-sm text-[#858C83]">Browse open errands and apply to opportunities that suit you.</p><Link to="/tasker/opportunities" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#31545A] px-4 py-2.5 text-sm font-semibold text-white">Find opportunities <ArrowRight size={15} /></Link></div>}
      </div>
    </DashboardLayout>
  )
}
