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
    description: "Get food, snacks and everyday essentials.",
    number: "01",
    symbol: "食",
  },
  {
    name: "Pickup & delivery",
    description: "Move packages and belongings around campus.",
    number: "02",
    symbol: "↗",
  },
  {
    name: "Laundry",
    description: "Get help with washing and clothing care.",
    number: "03",
    symbol: "◌",
  },
  {
    name: "Shopping",
    description: "Have someone shop for you.",
    number: "04",
    symbol: "▤",
  },
  {
    name: "Academic support",
    description: "Find legitimate study and academic assistance.",
    number: "05",
    symbol: "⌑",
  },
  {
    name: "Other errands",
    description: "Something else? Post what you need.",
    number: "06",
    symbol: "+",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what you need",
    description:
      "Choose a service or describe your errand. Add your location and proposed price.",
  },
  {
    number: "02",
    title: "Find your tasker",
    description:
      "Browse available students or receive offers from taskers around your area.",
  },
  {
    number: "03",
    title: "Get it done",
    description:
      "Agree on the details, make payment through the platform and track your errand.",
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
    try { return JSON.parse(localStorage.getItem('erranders-admin-settings') || '{}').featuredCarousel !== false; } catch { return true; }
  });
  const [carouselSeconds] = useState(() => {
    try { return Number(JSON.parse(localStorage.getItem('erranders-admin-settings') || '{}').carouselInterval) || 5; } catch { return 5; }
  });
  const featuredBusinesses = useMemo(() => {
    const approved = getBusinesses().filter((business) => business.reviewStatus === 'Approved' && business.featured);
    return approved.length ? approved.map((business) => ({ id: business.id, name: business.name, category: business.category, description: business.description, location: business.onlineOnly ? 'Online' : business.primaryLocation, initials: business.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2) })) : defaultFeaturedBusinesses;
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
        selectedCategory === "All services" ||
        category.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  const scrollToServices = () => {
    document.getElementById("services")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main data-theme-scope="home" className="min-h-screen overflow-hidden bg-[#F7F1E8] text-[#241820]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E8DCD2] bg-[#F7F1E8]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="/" className="flex items-center" aria-label="Errandas home">
            <img src="/errandas-logo.svg" alt="Errandas" className="h-11 w-auto max-w-[190px]" />
          </a>

          <nav className="hidden items-center gap-9 text-[13px] font-medium text-[#74665F] md:flex">
            <a href="#services" className="transition hover:text-[#351B2B]">
              Explore services
            </a>
            <a href="#marketplace" className="transition hover:text-[#351B2B]">
  Marketplace
</a>
            <a href="#how-it-works" className="transition hover:text-[#351B2B]">
              How it works
            </a>
            <a href="#locations" className="transition hover:text-[#351B2B]">
              Locations
            </a>
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <ThemeToggle />
            <a
              href="/login"
              className="text-[13px] font-semibold transition hover:text-[#F28C45]"
            >
              Log in
            </a>

            <a
              href="/signup"
            className="rounded-lg bg-[#351B2B] px-5 py-3 font-semibold !text-white transition hover:bg-[#241820]"
            >
              Get started
            </a>
          </div>

          <div className="flex items-center gap-2 md:hidden"><ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-[#351B2B] md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button></div>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E8DCD2] bg-[#F7F1E8] px-5 py-6 md:hidden">
            <nav className="flex flex-col gap-5 text-sm font-medium">
              <a href="#services" onClick={() => setMenuOpen(false)}>
                Explore services
              </a>
              <a href="#marketplace" onClick={() => setMenuOpen(false)}>
  Marketplace
</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
                How it works
              </a>
              <a href="#locations" onClick={() => setMenuOpen(false)}>
                Locations
              </a>
              <a href="/login">Log in</a>
              <a
                href="/signup"
                className="w-fit rounded-lg bg-[#351B2B] px-5 py-3 text-white"
              >
                Get started
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 pb-20 pt-14 sm:px-8 md:pb-28 md:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-12">
        <div>
          <div className="mb-7 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[2px] text-[#6C8267]">
          <span className="h-2 w-2 rounded-full bg-[#F28C45]" />
            Made for campus life
          </div>

          <h1 className="max-w-[720px] text-[clamp(3.3rem,7vw,6.3rem)] font-semibold leading-[0.99] tracking-[-0.075em]">
            Campus life,
            <br />
            <span className="relative inline-block text-[#F28C45]">minus the<span className="absolute -bottom-1 left-1 h-2 w-[88%] -rotate-2 rounded-full bg-[#F28C45]/20" /></span>
            <br />
            extra stress.
          </h1>

          <p className="mt-7 max-w-[470px] text-[15px] leading-7 text-[#74665F] sm:text-base">
            Need something done around FUTO? Find another student who can help.
            From everyday errands to quick deliveries, getting help is easier
            here.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="/signup"
              className="inline-flex items-center gap-3 rounded-lg bg-[#351B2B] px-6 py-4 text-sm font-semibold !text-white transition hover:bg-[#241820]"
            >
              Find a tasker
              <ArrowUpRight size={17} />
            </a>

            <a
              href="/signup"
              className="inline-flex items-center gap-3 rounded-lg border border-[#D9C9BF] px-6 py-4 text-sm font-semibold transition hover:border-[#351B2B] hover:text-[#351B2B]"
            >
              Become a tasker
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="mt-12 flex items-center gap-3 border-t border-[#E8DCD2] pt-6">
            <MapPin size={17} className="text-[#F28C45]" />
            <span className="text-sm text-[#74665F]">
              Starting at{" "}
              <strong className="font-semibold text-[#241820]">
                Federal University of Technology, Owerri
              </strong>
            </span>
          </div>
        </div>

        {/* Search panel */}
        <div className="relative isolate lg:pl-8">
          <div className="relative z-10 rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_28px_80px_rgba(53,27,43,0.13)] sm:p-9">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[1.5px] text-[#F28C45]">
                Find help around you
              </span>
              <Sparkles size={18} className="text-[#9BAA80]" />
            </div>

            <h2 className="mt-5 text-2xl font-semibold tracking-[-1px] sm:text-3xl">
              What do you need done?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#83766E]">
              Search for a service or tell us what you have in mind.
            </p>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                scrollToServices();
              }}
              className="mt-8"
            >
              <label
                htmlFor="service-search"
                className="mb-2 block text-xs font-semibold"
              >
                Search services
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#E8DCD2] bg-[#FBF8F4] px-4 py-4 transition focus-within:border-[#351B2B]">
                <Search size={19} className="shrink-0 text-[#8D7B72]" />

                <input
                  id="service-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="e.g. Food delivery, laundry..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#A3AAA1]"
                />
              </div>

              <label
                htmlFor="zone-select"
                className="mb-2 mt-6 block text-xs font-semibold"
              >
                Where do you need help?
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8D7B72]"
                />

                <select
                  id="zone-select"
                  value={selectedZone}
                  onChange={(event) => setSelectedZone(event.target.value)}
                  className="w-full rounded-xl border border-[#E8DCD2] bg-[#FBF8F4] py-4 pl-11 pr-10 text-sm outline-none focus:border-[#351B2B]"
                >
                  {zones.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8D7B72]"
                />
              </div>

              <button
                type="submit"
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#351B2B] py-4 text-sm font-semibold text-white shadow-lg shadow-[#351B2B]/15 transition hover:-translate-y-0.5 hover:bg-[#241820]"
              >
                Explore services
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="mt-6 flex items-center gap-2 border-t border-[#F0E6DE] pt-5 text-xs text-[#83766E]">
              <ShieldCheck size={16} className="text-[#F28C45]" />
              Student-focused. Built around campus.
            </div>
          </div>
        </div>
      </section>

      {/* Service categories */}
      <section
        id="services"
        className="scroll-mt-24 border-y border-[#E8DCD2] bg-[#EFE3D9] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#F28C45]">
                Browse what you need
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-2px] sm:text-5xl">
                Services around campus.
              </h2>

              <p className="mt-4 max-w-[490px] text-sm leading-7 text-[#74665F]">
                Whatever is taking up your time, there may be a student nearby
                who can help.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {["All services", ...categories.map((item) => item.name)].map(
                (category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                      selectedCategory === category
                        ? "border-[#351B2B] bg-[#351B2B] text-white"
                        : "border-[#D9C9BF] text-[#74665F] hover:border-[#351B2B]"
                    }`}
                  >
                    {category}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category) => (
              <button
                key={category.number}
                type="button"
                onClick={() => {
                  setSelectedCategory(category.name);
                  setSearch("");
                }}
                className="group flex min-h-[225px] flex-col rounded-2xl bg-[#F7F1E8] p-7 text-left transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(53,27,43,0.09)] sm:p-9"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-semibold text-[#A78F82]">
                    {category.number}
                  </span>

                  <span className="text-2xl text-[#351B2B] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
                    {category.symbol}
                  </span>
                </div>

                <div className="mt-auto">
                  <h3 className="text-xl font-semibold tracking-[-0.6px]">
                    {category.name}
                  </h3>

                  <p className="mt-2 max-w-[260px] text-sm leading-6 text-[#83766E]">
                    {category.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#351B2B]">
                    Explore category
                    <ArrowUpRight size={15} />
                  </div>
                </div>
              </button>
            ))}

            {filteredCategories.length === 0 && (
              <div className="col-span-full bg-[#F7F1E8] px-6 py-16 text-center">
                <Search
                  size={25}
                  className="mx-auto mb-4 text-[#F28C45]"
                />
                <h3 className="text-lg font-semibold">No matching services</h3>
                <p className="mt-2 text-sm text-[#83766E]">
                  Try another search or browse all services.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All services");
                  }}
                  className="mt-5 text-sm font-semibold text-[#351B2B] underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          <p className="mt-5 text-xs text-[#83766E]">
            Selected location:{" "}
            <strong className="font-semibold text-[#351B2B]">
              {selectedZone}
            </strong>
          </p>
        </div>
      </section>

{/* Business marketplace */}
<section
  id="marketplace"
  className="scroll-mt-24 border-y border-[#E8DCD2] bg-white py-20 sm:py-24"
>
  <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">

    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#F28C45]">
          Discover local businesses
        </p>

        <h2 className="mt-4 max-w-[650px] text-4xl font-semibold tracking-[-2px] sm:text-5xl">
          Your favourite campus finds, all in one place.
        </h2>

        <p className="mt-4 max-w-[480px] text-sm leading-7 text-[#74665F]">
          Discover food vendors, beauty brands, shops and service providers
          around campus and beyond.
        </p>
      </div>

      <a
        href="/marketplace"
        className="inline-flex w-fit items-center gap-2 border-b border-[#351B2B] pb-2 text-sm font-semibold text-[#351B2B]"
      >
        Explore marketplace
        <ArrowUpRight size={17} />
      </a>
    </div>

    {featuredEnabled && (
          <div className="relative mt-12 overflow-hidden rounded-[28px] bg-[#351B2B] p-7 text-white shadow-[0_24px_70px_rgba(53,27,43,0.18)] sm:p-10">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
      
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-[#D5E2B8]">
                  <Sparkles size={14} />
                  Featured business
                </span>
      
                <h3 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {featuredBusinesses[activeBusiness].name}
                </h3>
      
                <p className="mt-3 text-sm text-white/75">
                  {featuredBusinesses[activeBusiness].description}
                </p>
      
                <div className="mt-5 flex flex-wrap gap-4 text-xs text-white/65">
                  <span>{featuredBusinesses[activeBusiness].category}</span>
                  <span>
                    <MapPin size={13} className="mr-1 inline" />
                    {featuredBusinesses[activeBusiness].location}
                  </span>
                </div>
      
                <a
                  href={"/business/" + featuredBusinesses[activeBusiness].id}
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#F28C45] px-5 py-3 text-sm font-semibold text-[#241820] transition hover:bg-[#F6A66E]"
                >
                  Discover business
                  <ArrowRight size={16} />
                </a>
              </div>
      
              <div className="flex gap-2 md:flex-col">
                {featuredBusinesses.map((business, index) => (
                  <button
                    key={business.name}
                    type="button"
                    onClick={() => setActiveBusiness(index)}
                    aria-label={`Show ${business.name}`}
                    aria-pressed={activeBusiness === index}
                    className={`h-2 rounded-full transition-all md:h-10 md:w-2 ${
                      activeBusiness === index
                        ? "w-10 bg-[#F28C45]"
                        : "w-2 bg-white/30"
                    }`}
                  />
                ))}
              </div>
      
            </div>
          </div>
    )}

    {/* Business categories */}
    <div className="mt-14">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight">
          Explore business categories
        </h3>

        <Store size={21} className="text-[#351B2B]" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {businessCategories.map((category, index) => (
          <a
            key={category}
            href="/marketplace"
            className="group flex items-center justify-between rounded-2xl border border-[#E8DCD2] bg-[#FBF8F4] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#351B2B] hover:bg-white hover:shadow-md"
          >
            <div>
              <span className="text-xs font-semibold text-[#C27A4E]">
                0{index + 1}
              </span>

              <h4 className="mt-2 font-semibold">{category}</h4>
            </div>

            <ArrowUpRight
              size={18}
              className="text-[#351B2B] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </a>
        ))}
      </div>
    </div>

    {/* Business owner CTA */}
    <div className="mt-14 flex flex-col justify-between gap-6 border border-[#E8DCD2] bg-[#EFE3D9] p-7 sm:p-9 md:flex-row md:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#F28C45]">
          For business owners
        </p>

        <h3 className="mt-3 text-2xl font-semibold tracking-tight">
          Have a business? Bring it to Errandas.
        </h3>

        <p className="mt-3 max-w-[500px] text-sm leading-7 text-[#74665F]">
          Create your storefront, showcase your products or services
          and connect with customers around you.
        </p>
      </div>

      <a
        href="/signup"
        className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-[#351B2B] px-6 py-4 text-sm font-semibold !text-white transition hover:bg-[#241820]"
      >
        Register your business
        <ArrowUpRight size={17} />
      </a>
    </div>

  </div>
</section>

      {/* Marketplace explanation */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#F28C45]">
              More than a delivery app
            </p>

            <h2 className="mt-5 max-w-[470px] text-4xl font-semibold leading-[1.1] tracking-[-2px] sm:text-5xl">
              Your campus has people who can help.
            </h2>

            <p className="mt-6 max-w-[410px] text-sm leading-7 text-[#74665F]">
              Errandas connects students who need things done with other
              students willing to do them. You can request an errand, browse
              available services or earn by becoming a tasker.
            </p>

            <a
              href="/signup"
              className="mt-8 inline-flex items-center gap-3 border-b border-[#351B2B] pb-2 text-sm font-semibold text-[#351B2B]"
            >
              Join Errandas
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div id="how-it-works" className="scroll-mt-28">
            <div className="border-t border-[#E8DCD2]">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="grid gap-4 border-b border-[#E8DCD2] py-8 sm:grid-cols-[70px_1fr] sm:gap-7"
                >
                  <span className="text-sm font-semibold text-[#C27A4E]">
                    {step.number}
                  </span>

                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.5px]">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-[450px] text-sm leading-7 text-[#83766E]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tasker section */}
      <section className="relative overflow-hidden bg-[#351B2B] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 sm:px-8 md:grid-cols-[1fr_auto] lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#C2D19E]">
              For students who want to earn
            </p>

            <h2 className="mt-5 max-w-[700px] text-4xl font-semibold leading-[1.08] tracking-[-2px] sm:text-6xl">
              Turn your free time into something useful.
            </h2>

            <p className="mt-5 max-w-[530px] text-sm leading-7 text-[#D2DEDA]">
              Apply to become an Errandas tasker. Choose the areas you can
              cover, receive errand requests and earn for helping other
              students.
            </p>
          </div>

          <a
            href="/signup"
            className="inline-flex w-fit items-center gap-4 rounded-lg bg-white px-6 py-4 text-sm font-bold !text-black transition hover:bg-[#D0DDB1]"
          >
            Become a tasker
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      {/* Locations */}
      <section
        id="locations"
        className="scroll-mt-20 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-[600px]">
            <p className="text-xs font-bold uppercase tracking-[1.8px] text-[#F28C45]">
              Where we operate
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-2px] sm:text-5xl">
              Around FUTO.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#74665F]">
              Errandas is being built around the places students live, study
              and move through every day.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            {zones.slice(1).map((zone) => (
              <span
                key={zone}
                className="inline-flex items-center gap-2 border border-[#E8DCD2] bg-white px-4 py-3 text-sm text-[#4B3A42]"
              >
                <MapPin size={14} className="text-[#F28C45]" />
                {zone}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-8 bg-[#E8EBE2] px-7 py-12 sm:px-12 sm:py-16 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#F28C45]">
              Get started
            </p>

            <h2 className="mt-4 max-w-[570px] text-3xl font-semibold tracking-[-1.5px] sm:text-4xl">
              A little help can make a big difference.
            </h2>
          </div>

          <a
            href="/signup"
            className="inline-flex w-fit shrink-0 items-center gap-3 rounded-lg bg-[#351B2B] px-6 py-4 text-sm font-semibold !text-white transition hover:bg-[#241820]"
          >
            Create an account
            <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E8DCD2] bg-[#F7F1E8]">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center lg:px-12">
          <div>
            <a href="/" className="inline-flex items-center" aria-label="Errandas home">
              <img src="/errandas-logo.svg" alt="Errandas" className="h-10 w-auto max-w-[180px]" />
            </a>
            <p className="mt-2 text-xs text-[#83766E]">
              Making campus life a little easier.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium text-[#74665F]">
            <a href="#services" className="hover:text-[#351B2B]">
              Services
            </a>
            <a href="#how-it-works" className="hover:text-[#351B2B]">
              How it works
            </a>
            <a href="#locations" className="hover:text-[#351B2B]">
              Locations
            </a>
            <a href="/login" className="hover:text-[#351B2B]">
              Log in
            </a>
            <a href="#marketplace" onClick={() => setMenuOpen(false)}>
  Marketplace
</a>
          </div>

          <span className="text-xs text-[#A78F82]">
            © {new Date().getFullYear()} Errandas
          </span>
        </div>
      </footer>
    </main>
  );
}