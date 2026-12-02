import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  CheckCircle2,
  ChevronDown,
  Clock3,
  GraduationCap,
  MapPin,
  Menu,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  X,
} from "lucide-react";
import { getBusinesses } from "../../lib/erranders-demo";
import ThemeToggle from "../../components/ThemeToggle";

const zones = [
  "All FUTO areas",
  "Umuchima",
  "Eziobodo",
  "NDDC Hostel",
  "Tetfund Boys",
  "Tetfund Girls",
  "Hostel A",
  "Hostel B",
  "Hostel C",
  "Hostel D",
  "Hostel E",
  "Inside School",
];

const categories = [
  { name: "Food & groceries", description: "Meals, snacks and everyday essentials.", number: "01", symbol: "食" },
  { name: "Pickup & delivery", description: "Move packages and belongings around campus.", number: "02", symbol: "↗" },
  { name: "Laundry", description: "Get help with washing and clothing care.", number: "03", symbol: "◌" },
  { name: "Shopping", description: "Have someone shop for you.", number: "04", symbol: "▤" },
  { name: "Academic support", description: "Find legitimate study and academic assistance.", number: "05", symbol: "⌑" },
  { name: "Other errands", description: "Need a hand with something else? Post it.", number: "06", symbol: "+" },
];

const steps = [
  { number: "01", title: "Post what you need", description: "Describe the errand, choose your campus area and suggest a budget that works for you." },
  { number: "02", title: "Meet your match", description: "Browse students nearby or let interested taskers send you an offer." },
  { number: "03", title: "Get on with your day", description: "Agree on the details, pay securely through the platform and follow the task." },
];

const defaultFeaturedBusinesses = [
  { id: "campus-bites", name: "Campus Bites", category: "Food & drinks", description: "Meals, snacks and everyday cravings.", location: "Eziobodo", initials: "CB" },
  { id: "the-beauty-edit", name: "The Beauty Edit", category: "Beauty & skincare", description: "Beauty essentials and skincare products.", location: "Umuchima", initials: "BE" },
  { id: "fresh-finds", name: "Fresh Finds", category: "Groceries", description: "Everyday essentials delivered conveniently.", location: "FUTO", initials: "FF" },
];

const businessCategories = ["Food & groceries", "Beauty & skincare", "Fashion & accessories", "Laundry", "Beauty services", "Other services"];

export default function HomePage() {
  const [activeBusiness, setActiveBusiness] = useState(0);
  const [featuredEnabled] = useState(() => {
    try { return JSON.parse(localStorage.getItem("erranders-admin-settings") || "{}").featuredCarousel !== false; } catch { return true; }
  });
  const [carouselSeconds] = useState(() => {
    try { return Number(JSON.parse(localStorage.getItem("erranders-admin-settings") || "{}").carouselInterval) || 5; } catch { return 5; }
  });
  const featuredBusinesses = useMemo(() => {
    const approved = getBusinesses().filter((business) => business.reviewStatus === "Approved" && business.featured);
    return approved.length
      ? approved.map((business) => ({
          id: business.id,
          name: business.name,
          category: business.category,
          description: business.description,
          location: business.onlineOnly ? "Online" : business.primaryLocation,
          initials: business.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2),
        }))
      : defaultFeaturedBusinesses;
  }, []);
  const activeFeatured = featuredBusinesses[activeBusiness] || featuredBusinesses[0];

  useEffect(() => {
    if (!featuredEnabled || featuredBusinesses.length < 2) return;
    const interval = window.setInterval(() => setActiveBusiness((current) => (current + 1) % featuredBusinesses.length), carouselSeconds * 1000);
    return () => window.clearInterval(interval);
  }, [featuredBusinesses.length, featuredEnabled, carouselSeconds]);

  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("All FUTO areas");
  const [selectedCategory, setSelectedCategory] = useState("All services");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    return categories.filter((category) => {
      const matchesSearch = !query || category.name.toLowerCase().includes(query) || category.description.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "All services" || category.name === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  const scrollToServices = () => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  const closeMenu = () => setMenuOpen(false);

  return (
    <main data-theme-scope="home" className="min-h-screen overflow-hidden bg-[var(--canvas)] text-[var(--ink)]">
      <div className="bg-[var(--brand-deep)] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--canvas)] sm:text-xs">
        Built around FUTO · Made for the way students live
      </div>

      <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center" aria-label="Errandas home">
            <img src="/errandas-logo.svg" alt="Errandas" className="brand-logo h-10 w-auto max-w-[180px]" />
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--muted)] lg:flex">
            <a href="#services" className="transition hover:text-[var(--brand)]">Services</a>
            <a href="#marketplace" className="transition hover:text-[var(--brand)]">Marketplace</a>
            <a href="#how-it-works" className="transition hover:text-[var(--brand)]">How it works</a>
            <a href="#locations" className="transition hover:text-[var(--brand)]">Campus areas</a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <ThemeToggle />
            <a href="/login" className="text-sm font-semibold transition hover:text-[var(--brand)]">Log in</a>
            <a href="/signup" className="rounded-full bg-[var(--brand-fill)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90">Get started <ArrowUpRight className="ml-1 inline" size={15} /></a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="rounded-full border border-[var(--line)] p-2.5" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[var(--line)] bg-[var(--canvas)] px-5 py-5 md:hidden">
            <div className="mx-auto flex max-w-[1320px] flex-col gap-4 text-sm font-medium">
              <a href="#services" onClick={closeMenu}>Services</a>
              <a href="#marketplace" onClick={closeMenu}>Marketplace</a>
              <a href="#how-it-works" onClick={closeMenu}>How it works</a>
              <a href="#locations" onClick={closeMenu}>Campus areas</a>
              <a href="/login">Log in</a>
              <a href="/signup" className="mt-1 w-fit rounded-full bg-[var(--brand-fill)] px-5 py-3 text-white">Get started <ArrowUpRight className="ml-1 inline" size={15} /></a>
            </div>
          </nav>
        )}
      </header>

      <section className="px-5 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-12">
        <div className="mx-auto grid max-w-[1320px] overflow-hidden rounded-[2rem] bg-[var(--brand-fill)] text-white shadow-[0_24px_70px_rgba(53,27,43,0.16)] lg:min-h-[610px] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative flex flex-col justify-center px-7 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
            <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border border-white/10" />
            <div className="relative mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#F8C49E] sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" /> Your campus, connected
            </div>
            <h1 className="relative max-w-[720px] text-[clamp(3.2rem,7.2vw,6.6rem)] font-semibold leading-[0.91] tracking-[-0.075em]">
              Your day.<br />Your pace.<br /><span className="text-[#F6B17F]">Our errands.</span>
            </h1>
            <p className="relative mt-7 max-w-[490px] text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              Too busy, too tired or just not in the mood to leave your room? Get a helping hand from another student — or earn by being that helping hand.
            </p>
            <div className="relative mt-9 flex flex-wrap gap-3">
              <a href="/signup" className="inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-6 py-4 text-sm font-bold text-[#241820] transition hover:brightness-105">
                Find a tasker <ArrowUpRight size={17} />
              </a>
              <a href="/signup" className="inline-flex items-center gap-3 rounded-full border border-white/35 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10">
                Earn on campus <ArrowRight size={16} />
              </a>
            </div>
            <div className="relative mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/15 pt-6 text-xs text-white/65">
              <span className="inline-flex items-center gap-2"><MapPin size={15} className="text-[#F6B17F]" /> FUTO, Owerri</span>
              <span className="inline-flex items-center gap-2"><Users size={15} className="text-[#F6B17F]" /> Student-powered</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#F6B17F]" /> Built for campus life</span>
            </div>
          </div>

          <div className="relative flex items-center bg-[var(--surface-muted)] p-5 text-[var(--ink)] sm:p-8 lg:p-10">
            <div className="absolute right-8 top-8 hidden h-24 w-24 rounded-full bg-[var(--accent)]/20 sm:block" />
            <div className="relative w-full rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_45px_rgba(36,24,32,0.10)] sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--muted)]">The quick request</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">What do you need?</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-muted)] text-[var(--brand)]"><Sparkles size={21} /></span>
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Search campus services or find a category to get started.</p>

              <form onSubmit={(event) => { event.preventDefault(); scrollToServices(); }} className="mt-7 space-y-4">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold">I need help with</span>
                  <span className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-4 py-4 focus-within:border-[var(--accent)]">
                    <Search size={18} className="shrink-0 text-[var(--muted)]" />
                    <input id="service-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Food, laundry, shopping..." className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold">Your campus area</span>
                  <span className="relative flex items-center rounded-xl border border-[var(--line)] bg-[var(--canvas)]">
                    <MapPin size={17} className="absolute left-4 text-[var(--muted)]" />
                    <select value={selectedZone} onChange={(event) => setSelectedZone(event.target.value)} className="w-full appearance-none rounded-xl border-0 bg-transparent py-4 pl-11 pr-10 text-sm outline-none">
                      {zones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
                    </select>
                    <ChevronDown size={16} className="pointer-events-none absolute right-4 text-[var(--muted)]" />
                  </span>
                </label>
                <button type="submit" className="flex w-full items-center justify-center gap-3 rounded-xl bg-[var(--brand-fill)] py-4 text-sm font-bold text-white transition hover:opacity-90">
                  Explore services <ArrowRight size={17} />
                </button>
              </form>

              <div className="mt-5 flex items-center gap-2 border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
                <CheckCircle2 size={15} className="text-[var(--accent)]" /> No long process. Just tell us what you need.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-x divide-[var(--line)] px-5 sm:grid-cols-4 sm:px-8">
          {[
            { icon: <PackageCheck size={19} />, title: "Errands", detail: "Get things done" },
            { icon: <Bike size={19} />, title: "Taskers", detail: "Earn on your time" },
            { icon: <Store size={19} />, title: "Vendors", detail: "Grow your business" },
            { icon: <GraduationCap size={19} />, title: "Campus-first", detail: "Made for students" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 border-b border-[var(--line)] px-3 py-5 sm:border-b-0 sm:px-6 sm:py-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-muted)] text-[var(--brand)]">{item.icon}</span>
              <span><strong className="block text-sm font-semibold">{item.title}</strong><small className="mt-0.5 block text-[11px] text-[var(--muted)]">{item.detail}</small></span>
            </div>
          ))}
        </div>
      </section>

      <section id="services" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div className="max-w-[600px]">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Your to-do list, handled</p>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">One less thing<br className="hidden sm:block" /> on your mind.</h2>
              <p className="mt-5 max-w-[470px] text-sm leading-7 text-[var(--muted)] sm:text-base">From the everyday essentials to the random things that somehow become urgent, find help around campus.</p>
            </div>
            <div className="flex max-w-[600px] flex-wrap gap-2">
              {["All services", ...categories.map((item) => item.name)].map((category) => (
                <button key={category} type="button" onClick={() => setSelectedCategory(category)} aria-pressed={selectedCategory === category} className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition ${selectedCategory === category ? "border-[var(--brand-fill)] bg-[var(--brand-fill)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)]"}`}>
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category, index) => (
              <button key={category.number} type="button" onClick={() => { setSelectedCategory(category.name); setSearch(""); }} className="group flex min-h-[230px] flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[var(--shadow-card)] sm:p-8">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-widest text-[var(--muted)]">{category.number}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-muted)] text-2xl text-[var(--brand)] transition group-hover:bg-[var(--accent)] group-hover:text-[#241820]">{category.symbol}</span>
                </div>
                <div className="mt-auto pt-10">
                  <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{category.name}</h3>
                  <p className="mt-2 max-w-[260px] text-sm leading-6 text-[var(--muted)]">{category.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--brand)]">Explore service <ArrowUpRight size={15} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></span>
                </div>
              </button>
            ))}
            {filteredCategories.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
                <Search size={25} className="mx-auto mb-4 text-[var(--muted)]" />
                <h3 className="text-lg font-semibold">No matching services</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">Try another search or clear your filters.</p>
                <button type="button" onClick={() => { setSearch(""); setSelectedCategory("All services"); }} className="mt-5 text-sm font-semibold text-[var(--brand)] underline">Clear filters</button>
              </div>
            )}
          </div>
          <p className="mt-5 text-xs text-[var(--muted)]">Browsing area: <strong className="font-semibold text-[var(--brand)]">{selectedZone}</strong></p>
        </div>
      </section>

      <section id="marketplace" className="scroll-mt-24 bg-[var(--surface-muted)] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-[650px]">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand)]">The campus marketplace</p>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">Good finds.<br />Closer than you think.</h2>
              <p className="mt-5 max-w-[490px] text-sm leading-7 text-[var(--muted)] sm:text-base">Discover food spots, beauty brands, fashion plugs and useful services run by people around your campus.</p>
            </div>
            <a href="/marketplace" className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--brand)] px-5 py-3 text-sm font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-fill)] hover:text-white">Open marketplace <ArrowUpRight size={16} /></a>
          </div>

          {featuredEnabled && activeFeatured && (
            <div className="mt-12 grid overflow-hidden rounded-[1.75rem] bg-[var(--brand-fill)] text-white md:grid-cols-[0.8fr_1.2fr]">
              <div className="flex min-h-[250px] items-center justify-center bg-[var(--accent)] p-8 text-[#241820] md:min-h-[360px]">
                <div className="text-center">
                  <span className="mx-auto grid h-28 w-28 place-items-center rounded-[2rem] border border-[#241820]/15 bg-white/35 text-4xl font-bold tracking-tight">{activeFeatured.initials}</span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em]">Local business spotlight</p>
                </div>
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F6B17F]"><Sparkles size={15} /> Featured business</div>
                <h3 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">{activeFeatured.name}</h3>
                <p className="mt-4 max-w-[480px] text-sm leading-7 text-white/70">{activeFeatured.description}</p>
                <div className="mt-5 flex flex-wrap gap-4 text-xs text-white/65"><span>{activeFeatured.category}</span><span className="inline-flex items-center gap-1"><MapPin size={13} /> {activeFeatured.location}</span></div>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a href={"/business/" + activeFeatured.id} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#241820]">View storefront <ArrowRight size={16} /></a>
                  <div className="flex items-center gap-2" aria-label="Choose featured business">
                    {featuredBusinesses.map((business, index) => <button key={business.id} type="button" onClick={() => setActiveBusiness(index)} aria-label={`Show ${business.name}`} aria-pressed={activeBusiness === index} className={`h-2.5 rounded-full transition-all ${activeBusiness === index ? "w-8 bg-[var(--accent)]" : "w-2.5 bg-white/35"}`} />)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {businessCategories.map((category, index) => (
              <a key={category} href="/marketplace" className="group flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-[var(--shadow-card)] sm:p-6">
                <span><small className="text-xs font-bold tracking-widest text-[var(--muted)]">0{index + 1}</small><strong className="mt-2 block text-sm font-semibold sm:text-base">{category}</strong></span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--brand)] transition group-hover:bg-[var(--accent)] group-hover:text-[#241820]"><ArrowUpRight size={17} /></span>
              </a>
            ))}
          </div>

          <div className="mt-10 flex flex-col justify-between gap-6 rounded-[1.5rem] border border-[var(--line)] bg-[var(--canvas)] p-7 sm:p-9 md:flex-row md:items-center">
            <div className="max-w-[620px]">
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[var(--brand)]">Own a campus business?</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Put your business where students are looking.</h3>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">Create a storefront, show off your products or services and reach more customers around FUTO.</p>
            </div>
            <a href="/signup" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[var(--brand-fill)] px-6 py-4 text-sm font-bold text-white">Create a storefront <ArrowUpRight size={17} /></a>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Simple by design</p>
            <h2 className="mt-4 max-w-[500px] text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">You have things to do. We get it.</h2>
            <p className="mt-6 max-w-[420px] text-sm leading-7 text-[var(--muted)] sm:text-base">Errandas makes it easier to ask for help, find paid tasks and support student-run businesses — all in one campus marketplace.</p>
            <a href="/signup" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--brand-fill)] px-6 py-4 text-sm font-bold text-white">Join Errandas <ArrowUpRight size={16} /></a>
          </div>
          <div className="border-t border-[var(--line)]">
            {steps.map((step) => (
              <article key={step.number} className="grid gap-4 border-b border-[var(--line)] py-7 sm:grid-cols-[76px_1fr] sm:gap-8 sm:py-9">
                <span className="text-sm font-bold tracking-widest text-[var(--accent)]">{step.number}</span>
                <div><h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{step.title}</h3><p className="mt-3 max-w-[470px] text-sm leading-7 text-[var(--muted)]">{step.description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-28">
        <div className="mx-auto grid max-w-[1320px] overflow-hidden rounded-[2rem] bg-[var(--brand-fill)] text-white lg:grid-cols-[1fr_auto]">
          <div className="p-7 sm:p-12 lg:p-16">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F6B17F]">For students ready to earn</p>
            <h2 className="mt-4 max-w-[760px] text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">Your free hour could be someone’s answered prayer.</h2>
            <p className="mt-5 max-w-[570px] text-sm leading-7 text-white/70 sm:text-base">Become a tasker, choose the areas you can cover and earn by helping other students get things done.</p>
            <a href="/signup" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--accent)] px-6 py-4 text-sm font-bold text-[#241820]">Become a tasker <ArrowUpRight size={17} /></a>
          </div>
          <div className="hidden min-w-[260px] items-center justify-center bg-[var(--accent)] p-10 text-[#241820] lg:flex">
            <div className="text-center"><span className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-[#241820]/20"><Bike size={42} strokeWidth={1.4} /></span><p className="mt-5 text-xs font-bold uppercase tracking-[0.18em]">Move smart. Earn extra.</p></div>
          </div>
        </div>
      </section>

      <section id="locations" className="scroll-mt-24 border-y border-[var(--line)] bg-[var(--surface)] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1320px]">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Right around your corner</p><h2 className="mt-4 text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">FUTO is our starting point.</h2></div>
            <p className="max-w-[500px] text-sm leading-7 text-[var(--muted)]">From hostels to nearby student communities, Errandas is organised around the places campus life actually happens.</p>
          </div>
          <div className="mt-9 flex flex-wrap gap-2.5">
            {zones.slice(1).map((zone) => <span key={zone} className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--canvas)] px-4 py-3 text-xs font-semibold text-[var(--muted)]"><MapPin size={13} className="text-[var(--accent)]" />{zone}</span>)}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-7 rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface-muted)] p-7 sm:p-10 md:flex-row md:items-center">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand)]">Ready when you are</p><h2 className="mt-3 max-w-[620px] text-3xl font-semibold leading-tight tracking-[-0.05em] sm:text-4xl">Make campus life work a little better.</h2></div>
          <a href="/signup" className="inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[var(--brand-fill)] px-6 py-4 text-sm font-bold text-white">Create your account <ArrowRight size={17} /></a>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <a href="/" className="inline-flex items-center" aria-label="Errandas home"><img src="/errandas-logo.svg" alt="Errandas" className="brand-logo h-10 w-auto max-w-[180px]" /></a>
            <p className="mt-2 text-xs text-[var(--muted)]">Making campus life a little easier.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[var(--muted)]">
            <a href="#services" className="hover:text-[var(--brand)]">Services</a>
            <a href="#marketplace" className="hover:text-[var(--brand)]">Marketplace</a>
            <a href="#how-it-works" className="hover:text-[var(--brand)]">How it works</a>
            <a href="#locations" className="hover:text-[var(--brand)]">Campus areas</a>
            <a href="/login" className="hover:text-[var(--brand)]">Log in</a>
          </nav>
          <span className="text-xs text-[var(--muted)]">© {new Date().getFullYear()} Errandas</span>
        </div>
      </footer>
    </main>
  );
}
