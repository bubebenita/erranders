import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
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
  {
    name: "Food & groceries",
    description: "Food, snacks and everyday essentials. Sorted.",
    number: "01",
    symbol: "🍜",
    tone: "service-card--orange",
    size: "service-card--large",
  },
  {
    name: "Pickup & delivery",
    description: "Move packages and belongings around campus.",
    number: "02",
    symbol: "↗",
    tone: "service-card--plum",
    size: "",
  },
  {
    name: "Laundry",
    description: "Your clothes deserve a break too.",
    number: "03",
    symbol: "◌",
    tone: "service-card--rose",
    size: "",
  },
  {
    name: "Shopping",
    description: "Send someone to grab what you forgot.",
    number: "04",
    symbol: "▤",
    tone: "service-card--cream",
    size: "",
  },
  {
    name: "Academic support",
    description: "Find legitimate study and academic assistance.",
    number: "05",
    symbol: "⌑",
    tone: "service-card--yellow",
    size: "",
  },
  {
    name: "Other errands",
    description: "Water, quick help, small tasks. Just ask.",
    number: "06",
    symbol: "+",
    tone: "service-card--green",
    size: "service-card--wide",
  },
];

const steps = [
  {
    number: "01",
    title: "Post what you need",
    description: "Describe the task, choose your campus zone and suggest your budget.",
    note: "YOU SET THE BUDGET",
  },
  {
    number: "02",
    title: "Meet your tasker",
    description: "Browse students nearby or let available taskers send you offers.",
    note: "REAL STUDENTS, REAL HELP",
  },
  {
    number: "03",
    title: "Get on with your day",
    description: "Agree on the details, pay securely through the platform and track the errand.",
    note: "LESS STRESS, MORE TIME",
  },
];

const defaultFeaturedBusinesses = [
  {
    id: "campus-bites",
    name: "Campus Bites",
    category: "Food & drinks",
    description: "Meals, snacks and everyday cravings.",
    location: "Eziobodo",
    initials: "CB",
  },
  {
    id: "the-beauty-edit",
    name: "The Beauty Edit",
    category: "Beauty & skincare",
    description: "Beauty essentials and skincare products.",
    location: "Umuchima",
    initials: "BE",
  },
  {
    id: "fresh-finds",
    name: "Fresh Finds",
    category: "Groceries",
    description: "Everyday essentials delivered conveniently.",
    location: "FUTO",
    initials: "FF",
  },
];

const businessCategories = [
  "Food & groceries",
  "Beauty & skincare",
  "Fashion & accessories",
  "Laundry",
  "Beauty services",
  "Other services",
];

export default function HomePage() {
  const [activeBusiness, setActiveBusiness] = useState(0);
  const [featuredEnabled] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("erranders-admin-settings") || "{}").featuredCarousel !== false;
    } catch {
      return true;
    }
  });
  const [carouselSeconds] = useState(() => {
    try {
      return Number(JSON.parse(localStorage.getItem("erranders-admin-settings") || "{}").carouselInterval) || 5;
    } catch {
      return 5;
    }
  });
  const featuredBusinesses = useMemo(() => {
    const approved = getBusinesses().filter(
      (business) => business.reviewStatus === "Approved" && business.featured,
    );

    return approved.length
      ? approved.map((business) => ({
          id: business.id,
          name: business.name,
          category: business.category,
          description: business.description,
          location: business.onlineOnly ? "Online" : business.primaryLocation,
          initials: business.name
            .split(/\s+/)
            .map((part) => part[0])
            .join("")
            .slice(0, 2),
        }))
      : defaultFeaturedBusinesses;
  }, []);

  useEffect(() => {
    if (!featuredEnabled || featuredBusinesses.length < 2) return;

    const interval = window.setInterval(() => {
      setActiveBusiness((current) => (current + 1) % featuredBusinesses.length);
    }, carouselSeconds * 1000);

    return () => window.clearInterval(interval);
  }, [featuredBusinesses.length, featuredEnabled, carouselSeconds]);

  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("All FUTO areas");
  const [selectedCategory, setSelectedCategory] = useState("All services");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All services" || category.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  const scrollToServices = () => {
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <main
      data-theme-scope="home"
      className="home-page min-h-screen overflow-hidden bg-[#F7F1E8] text-[#2D2429] dark:bg-[#171216] dark:text-[#F5EDF0]"
    >
      <header className="sticky top-0 z-50 border-b border-[#E3D8D0] bg-[#F7F1E8]/95 backdrop-blur-xl dark:border-[#493743] dark:bg-[#171216]/95">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="/" className="flex items-center" aria-label="Errandas home">
            <img
              src="/errandas-logo.svg"
              alt="Errandas"
              className="brand-logo h-10 w-auto max-w-[180px]"
            />
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#766C70] dark:text-[#B9AAB2] md:flex">
            <a href="#services" className="transition hover:text-[#F28C45]">Errands</a>
            <a href="#marketplace" className="transition hover:text-[#F28C45]">Campus plugs</a>
            <a href="#how-it-works" className="transition hover:text-[#F28C45]">How it works</a>
            <a href="#locations" className="transition hover:text-[#F28C45]">FUTO zones</a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <ThemeToggle />
            <a href="/login" className="text-[13px] font-bold transition hover:text-[#F28C45]">Log in</a>
            <a
              href="/signup"
              className="rounded-full bg-[#351B2B] px-5 py-3 text-[13px] font-bold text-[#F7F1E8] transition hover:bg-[#4A263B] dark:bg-[#F28C45] dark:text-[#241820]"
            >
              Join the campus
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-full border border-[#E3D8D0] p-2.5 text-[#351B2B] dark:border-[#493743] dark:text-[#F5EDF0]"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E3D8D0] bg-[#F7F1E8] px-5 py-6 dark:border-[#493743] dark:bg-[#241B22] md:hidden">
            <nav className="flex flex-col gap-5 text-sm font-semibold">
              <a href="#services" onClick={closeMenu}>Errands</a>
              <a href="#marketplace" onClick={closeMenu}>Campus plugs</a>
              <a href="#how-it-works" onClick={closeMenu}>How it works</a>
              <a href="#locations" onClick={closeMenu}>FUTO zones</a>
              <a href="/login">Log in</a>
              <a href="/signup" className="w-fit rounded-full bg-[#351B2B] px-5 py-3 text-[#F7F1E8]">Join the campus</a>
            </nav>
          </div>
        )}
      </header>

      <section className="mx-auto max-w-[1440px] px-5 pb-12 pt-7 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCCFC6] bg-[#FFFCF8] px-3 py-2 text-[10px] font-black uppercase tracking-[1.7px] text-[#351B2B] dark:border-[#493743] dark:bg-[#241B22] dark:text-[#F5EDF0]">
            <span className="h-2 w-2 rounded-full bg-[#F28C45]" />
            Made for campus life
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#766C70] dark:text-[#B9AAB2]">
            FUTO first · More campuses next
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-12 lg:grid-rows-[minmax(270px,1fr)_minmax(190px,.7fr)]">
          <div className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[28px] bg-[#351B2B] p-7 text-[#F7F1E8] sm:p-10 lg:col-span-7 lg:row-span-2 lg:p-12">
            <div className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full border-[36px] border-[#F28C45]/20 sm:h-80 sm:w-80" />
            <div className="pointer-events-none absolute -right-2 top-32 rotate-12 text-[110px] font-black leading-none text-[#F28C45] sm:right-5 sm:text-[150px]">↗</div>

            <div className="relative z-10 flex items-center gap-2 text-[10px] font-black uppercase tracking-[2px] text-[#E7B6C2]">
              <Sparkles size={15} /> The campus plug for getting things done
            </div>

            <h1 className="relative z-10 mt-12 max-w-[720px] text-[clamp(3.5rem,8vw,7.6rem)] font-black leading-[.86] tracking-[-.085em]">
              Your to-do
              <br />
              list is <span className="text-[#F28C45]">not</span>
              <br />
              your whole life.
            </h1>

            <p className="relative z-10 mt-7 max-w-[430px] text-sm leading-7 text-[#E8DCE1] sm:text-base">
              Too busy for that errand? Need an extra hand? Find a student who can help — or make money helping somebody else.
            </p>

            <div className="relative z-10 mt-8 flex flex-wrap gap-3">
              <a
                href="/signup"
                className="inline-flex items-center gap-3 rounded-full bg-[#F28C45] px-6 py-4 text-sm font-black text-[#241820] transition hover:-translate-y-0.5 hover:bg-[#FFAA6C]"
              >
                Find me a tasker <ArrowUpRight size={17} />
              </a>
              <a
                href="/signup"
                className="inline-flex items-center gap-3 rounded-full border border-white/35 px-6 py-4 text-sm font-bold text-[#F7F1E8] transition hover:bg-white/10"
              >
                I want to earn <ArrowRight size={16} />
              </a>
            </div>

            <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/20 pt-6 text-[11px] font-semibold text-[#E8DCE1]">
              <span className="inline-flex items-center gap-2"><MapPin size={14} /> FUTO, Owerri</span>
              <span>Errands · Taskers · Vendors</span>
            </div>

            <span className="absolute bottom-24 right-7 hidden -rotate-6 rounded-full bg-[#E7B6C2] px-4 py-2 text-[10px] font-black uppercase tracking-[1.4px] text-[#351B2B] sm:block">
              No long story ↗
            </span>
          </div>

          <a
            href="/signup"
            className="group relative flex min-h-[205px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#F28C45] p-7 text-[#241820] transition hover:-translate-y-1 lg:col-span-5"
          >
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-black uppercase tracking-[1.6px]">01 / Need a hand?</span>
              <span className="text-4xl transition-transform group-hover:rotate-12">✳</span>
            </div>
            <div className="relative z-10">
              <h2 className="max-w-[400px] text-3xl font-black leading-[.95] tracking-[-.06em] sm:text-4xl">Stay in bed. Send an errand.</h2>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wide">Post what you need <ArrowUpRight size={16} /></span>
            </div>
            <span className="absolute -bottom-9 right-5 text-[130px] font-black leading-none text-[#351B2B]/10">01</span>
          </a>

          <div className="grid min-h-[205px] grid-cols-2 gap-3 lg:col-span-5">
            <a href="/signup" className="group flex flex-col justify-between rounded-[28px] bg-[#E7B6C2] p-5 text-[#351B2B] transition hover:-translate-y-1 sm:p-6">
              <span className="text-[10px] font-black uppercase tracking-[1.3px]">02 / Make money</span>
              <div>
                <span className="mb-3 block text-3xl">₦</span>
                <h2 className="text-xl font-black leading-[.95] tracking-[-.05em] sm:text-2xl">Your free time has value.</h2>
                <span className="mt-4 inline-flex items-center gap-1 text-[10px] font-black uppercase">Become a tasker <ArrowUpRight size={14} /></span>
              </div>
            </a>
            <a href="/marketplace" className="group flex flex-col justify-between rounded-[28px] bg-[#D8DDAF] p-5 text-[#273022] transition hover:-translate-y-1 sm:p-6">
              <span className="text-[10px] font-black uppercase tracking-[1.3px]">03 / Find your plug</span>
              <div>
                <span className="mb-3 block text-3xl">✳</span>
                <h2 className="text-xl font-black leading-[.95] tracking-[-.05em] sm:text-2xl">Campus businesses, in one spot.</h2>
                <span className="mt-4 inline-flex items-center gap-1 text-[10px] font-black uppercase">Explore vendors <ArrowUpRight size={14} /></span>
              </div>
            </a>
          </div>
        </div>

        <div className="mt-3 rounded-[24px] border border-[#E3D8D0] bg-[#FFFCF8] p-4 shadow-[0_12px_35px_rgba(53,27,43,.06)] dark:border-[#493743] dark:bg-[#241B22] sm:p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              scrollToServices();
            }}
            className="grid gap-3 md:grid-cols-[1.3fr_.8fr_auto] md:items-end"
          >
            <div>
              <label htmlFor="service-search" className="mb-2 block text-[10px] font-black uppercase tracking-[1.5px] text-[#766C70] dark:text-[#B9AAB2]">What are we sorting today?</label>
              <div className="flex items-center gap-3 rounded-2xl border border-[#E3D8D0] bg-[#F7F1E8] px-4 py-3.5 dark:border-[#493743] dark:bg-[#171216]">
                <Search size={18} className="shrink-0 text-[#A85D32]" />
                <input
                  id="service-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Food run, laundry, package pickup..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#9A8F91] dark:text-[#F5EDF0]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="zone-select" className="mb-2 block text-[10px] font-black uppercase tracking-[1.5px] text-[#766C70] dark:text-[#B9AAB2]">Your campus zone</label>
              <div className="relative">
                <MapPin size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A85D32]" />
                <select
                  id="zone-select"
                  value={selectedZone}
                  onChange={(event) => setSelectedZone(event.target.value)}
                  className="w-full appearance-none rounded-2xl border border-[#E3D8D0] bg-[#F7F1E8] py-3.5 pl-11 pr-10 text-sm dark:border-[#493743] dark:bg-[#171216] dark:text-[#F5EDF0]"
                >
                  {zones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#A85D32]" />
              </div>
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#351B2B] px-6 py-4 text-sm font-black text-[#F7F1E8] transition hover:bg-[#4A263B] dark:bg-[#F28C45] dark:text-[#241820]">
              Find help <ArrowRight size={17} />
            </button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#EDE4DD] pt-4 text-[10px] font-bold uppercase tracking-[1.2px] text-[#766C70] dark:border-[#493743] dark:text-[#B9AAB2]">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-[#A85D32]" /> Student-focused</span>
            <span>Set your own budget</span>
            <span>Built around FUTO</span>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 bg-[#EFE6DC] py-20 dark:bg-[#201820] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[2px] text-[#A85D32]">The errand menu</p>
              <h2 className="mt-4 max-w-[650px] text-4xl font-black leading-[.95] tracking-[-.07em] sm:text-6xl">Small tasks. <span className="text-[#A85D32]">Big relief.</span></h2>
              <p className="mt-4 max-w-[480px] text-sm leading-7 text-[#766C70] dark:text-[#B9AAB2]">Pick a category, tell us what you need and let somebody nearby take it from there.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["All services", ...categories.map((item) => item.name)].map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full border px-4 py-2.5 text-[11px] font-bold transition ${
                    selectedCategory === category
                      ? "border-[#351B2B] bg-[#351B2B] text-[#F7F1E8] dark:border-[#F28C45] dark:bg-[#F28C45] dark:text-[#241820]"
                      : "border-[#D8C9BF] bg-[#FFFCF8] text-[#5F5359] hover:border-[#A85D32] dark:border-[#493743] dark:bg-[#241B22] dark:text-[#D7C9D0]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {filteredCategories.map((category) => (
              <button
                key={category.number}
                type="button"
                onClick={() => {
                  setSelectedCategory(category.name);
                  setSearch("");
                }}
                className={`group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[26px] p-6 text-left transition hover:-translate-y-1 sm:p-7 lg:col-span-4 ${category.tone} ${category.size}`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-black uppercase tracking-[1.5px] opacity-70">{category.number} / CATEGORY</span>
                  <span className="text-4xl transition-transform group-hover:rotate-12">{category.symbol}</span>
                </div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-black leading-[.95] tracking-[-.06em] sm:text-3xl">{category.name}</h3>
                  <p className="mt-3 max-w-[260px] text-xs leading-6 opacity-75">{category.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-wide">Explore this <ArrowUpRight size={15} /></span>
                </div>
                <span className="pointer-events-none absolute -bottom-8 -right-1 text-[120px] font-black leading-none opacity-[.08]">{category.number}</span>
              </button>
            ))}
            {filteredCategories.length === 0 && (
              <div className="col-span-full rounded-[26px] bg-[#FFFCF8] px-6 py-16 text-center dark:bg-[#241B22]">
                <Search size={25} className="mx-auto mb-4 text-[#A85D32]" />
                <h3 className="text-lg font-black">No matching services yet</h3>
                <p className="mt-2 text-sm text-[#766C70] dark:text-[#B9AAB2]">Try another search or browse all services.</p>
                <button type="button" onClick={() => { setSearch(""); setSelectedCategory("All services"); }} className="mt-5 text-sm font-bold text-[#A85D32] underline">Clear filters</button>
              </div>
            )}
          </div>

          <p className="mt-5 text-xs text-[#766C70] dark:text-[#B9AAB2]">
            Showing services for <strong className="font-black text-[#351B2B] dark:text-[#F28C45]">{selectedZone}</strong>
          </p>
        </div>
      </section>

      <section id="marketplace" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[2px] text-[#A85D32]">Your campus plug list</p>
              <h2 className="mt-4 max-w-[700px] text-4xl font-black leading-[.95] tracking-[-.07em] sm:text-6xl">Find your people. <span className="text-[#A85D32]">Find your plug.</span></h2>
              <p className="mt-4 max-w-[500px] text-sm leading-7 text-[#766C70] dark:text-[#B9AAB2]">Food spots, beauty brands, fashion plugs and useful services — discover businesses around campus.</p>
            </div>
            <a href="/marketplace" className="inline-flex w-fit items-center gap-2 rounded-full border border-[#351B2B] px-5 py-3 text-xs font-black uppercase tracking-wide text-[#351B2B] transition hover:bg-[#351B2B] hover:text-[#F7F1E8] dark:border-[#F28C45] dark:text-[#F28C45] dark:hover:bg-[#F28C45] dark:hover:text-[#241820]">
              Explore marketplace <ArrowUpRight size={16} />
            </a>
          </div>

          {featuredEnabled && (
            <div className="mt-10 grid gap-3 lg:grid-cols-12">
              <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#351B2B] p-7 text-[#F7F1E8] sm:p-10 lg:col-span-8">
                <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-[#F28C45]/20" />
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-[10px] font-black uppercase tracking-[1.3px] text-[#F5C59E]"><Sparkles size={13} /> Featured campus business</span>
                  <span className="text-xs font-bold text-white/60">{String(activeBusiness + 1).padStart(2, "0")} / {String(featuredBusinesses.length).padStart(2, "0")}</span>
                </div>
                <div className="relative z-10 mt-12">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F28C45] text-sm font-black text-[#241820]">{featuredBusinesses[activeBusiness].initials}</div>
                  <h3 className="max-w-[550px] text-4xl font-black leading-[.95] tracking-[-.06em] sm:text-5xl">{featuredBusinesses[activeBusiness].name}</h3>
                  <p className="mt-3 max-w-[430px] text-sm leading-6 text-white/75">{featuredBusinesses[activeBusiness].description}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-wide text-[#E7B6C2]">
                    <span>{featuredBusinesses[activeBusiness].category}</span>
                    <span><MapPin size={13} className="mr-1 inline" />{featuredBusinesses[activeBusiness].location}</span>
                  </div>
                  <a href={"/business/" + featuredBusinesses[activeBusiness].id} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#F28C45] px-5 py-3 text-xs font-black text-[#241820] transition hover:bg-[#FFAA6C]">
                    Visit storefront <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-[28px] bg-[#E7B6C2] p-6 text-[#351B2B] lg:col-span-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[1.5px]">The vendor directory</span>
                  <h3 className="mt-5 text-3xl font-black leading-[.95] tracking-[-.06em]">Good businesses deserve a bigger audience.</h3>
                  <p className="mt-4 text-xs leading-6 text-[#563B49]">Find new favourites or put your own business in front of more students.</p>
                </div>
                <div className="mt-8 flex items-center justify-between gap-3">
                  <a href="/signup" className="inline-flex items-center gap-2 rounded-full bg-[#351B2B] px-4 py-3 text-[10px] font-black uppercase text-[#F7F1E8]">Open a storefront <ArrowUpRight size={14} /></a>
                  <Store size={34} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-[22px] border border-[#E3D8D0] bg-[#FFFCF8] p-4 dark:border-[#493743] dark:bg-[#241B22] lg:col-span-12">
                <span className="text-[10px] font-black uppercase tracking-[1.5px] text-[#766C70] dark:text-[#B9AAB2]">Jump to a featured business</span>
                <div className="flex items-center gap-2">
                  {featuredBusinesses.map((business, index) => (
                    <button
                      key={business.name}
                      type="button"
                      onClick={() => setActiveBusiness(index)}
                      aria-label={`Show ${business.name}`}
                      aria-pressed={activeBusiness === index}
                      className={`h-2.5 rounded-full transition-all ${
                        activeBusiness === index ? "w-9 bg-[#F28C45]" : "w-2.5 bg-[#D6C7C9] dark:bg-[#65515E]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 className="text-xl font-black tracking-tight">Browse by business type</h3>
              <Store size={21} className="text-[#A85D32]" />
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {businessCategories.map((category, index) => (
                <a key={category} href="/marketplace" className="group flex items-center justify-between rounded-2xl border border-[#E3D8D0] bg-[#FFFCF8] p-5 transition hover:-translate-y-1 hover:border-[#F28C45] dark:border-[#493743] dark:bg-[#241B22]">
                  <div>
                    <span className="text-[10px] font-black text-[#A85D32]">0{index + 1}</span>
                    <h4 className="mt-2 font-black">{category}</h4>
                  </div>
                  <ArrowUpRight size={18} className="text-[#A85D32] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-[#D8DDAF] py-20 text-[#273022] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[2px] text-[#536044]">No complicated process</p>
              <h2 className="mt-4 text-4xl font-black leading-[.93] tracking-[-.07em] sm:text-6xl">Three steps.<br />Then breathe.</h2>
              <p className="mt-5 max-w-[390px] text-sm leading-7 text-[#536044]">You have enough going on. Getting a little help should be the easy part.</p>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="flex min-h-[245px] flex-col rounded-[24px] bg-[#F7F1E8] p-6 dark:bg-[#241B22] dark:text-[#F5EDF0]">
                  <span className="text-4xl font-black tracking-[-.08em] text-[#A85D32]">{step.number}</span>
                  <h3 className="mt-8 text-xl font-black leading-[.95] tracking-[-.05em]">{step.title}</h3>
                  <p className="mt-3 text-xs leading-6 text-[#766C70] dark:text-[#B9AAB2]">{step.description}</p>
                  <span className="mt-auto pt-5 text-[9px] font-black uppercase tracking-[1.2px] text-[#A85D32]">{step.note}</span>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-3 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[28px] bg-[#F28C45] p-7 text-[#241820] sm:p-10 lg:col-span-8">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[10px] font-black uppercase tracking-[1.8px]">For the campus earners</span>
              <span className="text-4xl">₦</span>
            </div>
            <div className="mt-14">
              <h2 className="max-w-[720px] text-4xl font-black leading-[.9] tracking-[-.07em] sm:text-6xl">Your free time could be somebody else's lifesaver.</h2>
              <p className="mt-5 max-w-[500px] text-sm leading-7 text-[#57351F]">Become an Errandas tasker. Choose the areas you can cover, receive requests and earn by helping other students get things done.</p>
              <a href="/signup" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#351B2B] px-6 py-4 text-xs font-black uppercase tracking-wide text-[#F7F1E8] transition hover:bg-[#4A263B]">Become a tasker <ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div className="flex min-h-[300px] flex-col justify-between rounded-[28px] bg-[#351B2B] p-7 text-[#F7F1E8] sm:p-9 lg:col-span-4">
            <span className="text-[10px] font-black uppercase tracking-[1.7px] text-[#E7B6C2]">For campus vendors</span>
            <div>
              <Store size={35} className="mb-5 text-[#F28C45]" />
              <h3 className="text-3xl font-black leading-[.95] tracking-[-.06em]">Your business needs more eyes on it.</h3>
              <p className="mt-4 text-xs leading-6 text-[#E8DCE1]">Set up a storefront and get discovered by students around FUTO.</p>
              <a href="/signup" className="mt-6 inline-flex items-center gap-2 text-xs font-black uppercase text-[#F28C45]">Bring your business <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </div>
      </section>

      <section id="locations" className="scroll-mt-24 border-y border-[#E3D8D0] bg-[#FFFCF8] py-16 dark:border-[#493743] dark:bg-[#241B22] sm:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:px-12">
          <div className="max-w-[560px]">
            <p className="text-[10px] font-black uppercase tracking-[2px] text-[#A85D32]">Know your area</p>
            <h2 className="mt-4 text-4xl font-black leading-[.95] tracking-[-.07em] sm:text-5xl">Right around your corner.</h2>
            <p className="mt-4 text-sm leading-7 text-[#766C70] dark:text-[#B9AAB2]">Starting with the places FUTO students already know. Pick your zone when you post an errand.</p>
          </div>
          <div className="flex max-w-[650px] flex-wrap gap-2">
            {zones.slice(1).map((zone) => (
              <span key={zone} className="inline-flex items-center gap-2 rounded-full border border-[#E3D8D0] bg-[#F7F1E8] px-4 py-2.5 text-xs font-bold text-[#5F5359] dark:border-[#493743] dark:bg-[#171216] dark:text-[#D7C9D0]">
                <MapPin size={13} className="text-[#A85D32]" /> {zone}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-7 rounded-[28px] bg-[#E7B6C2] p-7 text-[#351B2B] sm:p-10 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[1.7px]">Your campus. Your people. Your Errandas.</p>
            <h2 className="mt-4 max-w-[620px] text-3xl font-black leading-[.95] tracking-[-.06em] sm:text-5xl">Make campus life move a little easier.</h2>
          </div>
          <a href="/signup" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#351B2B] px-6 py-4 text-xs font-black uppercase tracking-wide text-[#F7F1E8] transition hover:bg-[#4A263B]">Get started <ArrowUpRight size={16} /></a>
        </div>
      </section>

      <footer className="home-footer border-t border-[#593B4C] bg-[#241820] text-[#F7F1E8]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center lg:px-12">
          <div>
            <a href="/" className="inline-flex items-center" aria-label="Errandas home">
              <img src="/errandas-logo-dark.svg" alt="Errandas" className="h-10 w-auto max-w-[180px]" />
            </a>
            <p className="mt-2 text-xs text-[#D2C2CA]">Making campus life a little easier.</p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold text-[#F0E4E9]">
            <a href="#services" className="transition hover:text-[#F28C45]">Services</a>
            <a href="#marketplace" className="transition hover:text-[#F28C45]">Marketplace</a>
            <a href="#how-it-works" className="transition hover:text-[#F28C45]">How it works</a>
            <a href="#locations" className="transition hover:text-[#F28C45]">Locations</a>
            <a href="/login" className="transition hover:text-[#F28C45]">Log in</a>
            <a href="/terms" className="transition hover:text-[#F28C45]">Terms &amp; Conditions</a>
          </div>
          <span className="text-xs text-[#D2C2CA]">© {new Date().getFullYear()} Errandas</span>
        </div>
      </footer>
    </main>
  );
}
