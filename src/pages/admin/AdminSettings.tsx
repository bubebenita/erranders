import { useEffect, useState } from 'react'
import {
  Check,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Store,
  Wallet,
  Globe,
  LockKeyhole,
} from 'lucide-react'

import DashboardLayout from '../../components/dashboard/DashboardLayout'

interface PlatformSettings {
  appName: string
  supportEmail: string
  supportPhone: string
  featuredCarousel: boolean
  carouselInterval: number
  maxFeaturedBusinesses: number
  productListingsVisible: boolean
  commissionRate: number
}

const STORAGE_KEY = 'erranders-admin-settings'

const defaultSettings: PlatformSettings = {
  appName: 'Erranders',
  supportEmail: 'support@erranders.com',
  supportPhone: '',
  featuredCarousel: true,
  carouselInterval: 5,
  maxFeaturedBusinesses: 5,
  productListingsVisible: true,
  commissionRate: 5,
}

function Toggle({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onChange}
      className={`relative h-6 w-11 rounded-full transition ${
        enabled ? 'bg-[#315E9B]' : 'bg-gray-300'
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
          enabled ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  )
}

function SettingCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#E5EAF1] py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-xl">
        <h3 className="font-semibold text-[#182D4C]">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-[#718096]">
          {description}
        </p>
      </div>

      <div className="w-full sm:w-auto sm:min-w-[220px]">
        {children}
      </div>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-[#E1E8F0] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-3 flex items-start gap-3">
        <div className="rounded-xl bg-[#EDF3FB] p-3 text-[#315E9B]">
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#182D4C]">{title}</h2>
          <p className="mt-1 text-sm text-[#718096]">{description}</p>
        </div>
      </div>

      {children}
    </section>
  )
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<PlatformSettings>(
    defaultSettings,
  )

  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (stored) {
        const parsed = JSON.parse(stored)

        setSettings({
          ...defaultSettings,
          ...parsed,
        })
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const updateSetting = <K extends keyof PlatformSettings>(
    key: K,
    value: PlatformSettings[K],
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }))

    setSaved(false)
  }

  const handleSave = () => {
    try {
      const safeSettings = { ...settings, commissionRate: Number.isFinite(settings.commissionRate) ? Math.min(100, Math.max(0, settings.commissionRate)) : defaultSettings.commissionRate }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSettings))
      setSettings(safeSettings)
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  const handleReset = () => {
    setSettings(defaultSettings)
    localStorage.removeItem(STORAGE_KEY)
    setSaved(false)
  }

  const inputClass =
    'w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-4 py-3 text-sm text-[#182D4C] outline-none transition focus:border-[#315E9B] focus:ring-2 focus:ring-[#315E9B]/10'

  return (
    <DashboardLayout
      title="Platform Settings"
      description="Configure general platform preferences and marketplace behaviour."
    >
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Page introduction */}
        <div className="rounded-2xl bg-[#102A56] p-6 text-white sm:p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-white/10 p-3">
              <Settings size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Platform Configuration
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                Manage how Erranders operates, how businesses appear
                in the marketplace and how platform policies are
                presented.
              </p>
            </div>
          </div>
        </div>

        {/* Platform information */}
        <Section
          icon={Globe}
          title="Platform Information"
          description="Basic information displayed across Erranders."
        >
          <div className="grid gap-5 pt-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="appName"
                className="mb-2 block text-sm font-medium text-[#34445C]"
              >
                Application name
              </label>

              <input
                id="appName"
                value={settings.appName}
                onChange={(event) =>
                  updateSetting('appName', event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="supportEmail"
                className="mb-2 block text-sm font-medium text-[#34445C]"
              >
                Support email
              </label>

              <input
                id="supportEmail"
                type="email"
                value={settings.supportEmail}
                onChange={(event) =>
                  updateSetting('supportEmail', event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="supportPhone"
                className="mb-2 block text-sm font-medium text-[#34445C]"
              >
                Support phone
              </label>

              <input
                id="supportPhone"
                type="tel"
                placeholder="Enter support phone number"
                value={settings.supportPhone}
                onChange={(event) =>
                  updateSetting('supportPhone', event.target.value)
                }
                className={inputClass}
              />
            </div>
          </div>
        </Section>

        {/* Marketplace settings */}
        <Section
          icon={Store}
          title="Marketplace Settings"
          description="Control featured businesses and marketplace visibility."
        >
          <SettingCard
            title="Featured business carousel"
            description="Display approved featured businesses on the homepage."
          >
            <div className="flex items-center justify-between sm:justify-end sm:gap-3">
              <span className="text-sm text-[#718096]">
                {settings.featuredCarousel ? 'Enabled' : 'Disabled'}
              </span>

              <Toggle
                enabled={settings.featuredCarousel}
                onChange={() =>
                  updateSetting(
                    'featuredCarousel',
                    !settings.featuredCarousel,
                  )
                }
              />
            </div>
          </SettingCard>

          <SettingCard
            title="Carousel rotation interval"
            description="How frequently the featured business banner changes."
          >
            <select
              value={settings.carouselInterval}
              onChange={(event) =>
                updateSetting(
                  'carouselInterval',
                  Number(event.target.value),
                )
              }
              disabled={!settings.featuredCarousel}
              className={inputClass}
            >
              <option value={3}>Every 3 seconds</option>
              <option value={5}>Every 5 seconds</option>
              <option value={8}>Every 8 seconds</option>
            </select>
          </SettingCard>

          <SettingCard
            title="Maximum featured businesses"
            description="Maximum number of businesses eligible for the homepage carousel."
          >
            <select
              value={settings.maxFeaturedBusinesses}
              onChange={(event) =>
                updateSetting(
                  'maxFeaturedBusinesses',
                  Number(event.target.value),
                )
              }
              className={inputClass}
            >
              <option value={3}>3 businesses</option>
              <option value={5}>5 businesses</option>
              <option value={8}>8 businesses</option>
              <option value={10}>10 businesses</option>
            </select>
          </SettingCard>

          <SettingCard
            title="Product listing visibility"
            description="Allow approved business products to appear in the marketplace."
          >
            <div className="flex items-center justify-between sm:justify-end sm:gap-3">
              <span className="text-sm text-[#718096]">
                {settings.productListingsVisible ? 'Visible' : 'Hidden'}
              </span>

              <Toggle
                enabled={settings.productListingsVisible}
                onChange={() =>
                  updateSetting(
                    'productListingsVisible',
                    !settings.productListingsVisible,
                  )
                }
              />
            </div>
          </SettingCard>
        </Section>

        {/* Verification policies */}
        <Section
          icon={ShieldCheck}
          title="Verification Policies"
          description="Important platform trust and safety requirements."
        >
          <SettingCard
            title="Manual tasker approval"
            description="Taskers must be reviewed and approved by an administrator before accepting errands."
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#315E9B]">
              <LockKeyhole size={16} />
              Required
            </div>
          </SettingCard>

          <SettingCard
            title="Task card verification"
            description="Task cards must pass administrator review before receiving a Verified Task Card badge."
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#315E9B]">
              <LockKeyhole size={16} />
              Required
            </div>
          </SettingCard>
          <SettingCard
            title="Special Verified Tasker badge"
            description="This is a separate manual trust badge. Admins award it after reviewing delivery history and customer feedback; student identity approval alone does not grant it."
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#315E9B]">
              <LockKeyhole size={16} />
              Admin awarded
            </div>
          </SettingCard>
          <SettingCard
            title="Verified Tasker premium offers"
            description="Only taskers with the special badge can quote above a customer's proposed task fee. Customers always choose which offer to accept."
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#315E9B]">
              <LockKeyhole size={16} />
              Badge required
            </div>
          </SettingCard>

          <SettingCard
            title="Business verification"
            description="Businesses must be approved before their storefronts become publicly visible."
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#315E9B]">
              <LockKeyhole size={16} />
              Required
            </div>
          </SettingCard>
        </Section>

        {/* Financial policies */}
        <Section
          icon={Wallet}
          title="Financial Policies"
          description="Current platform commission and payment rules."
        >
          <SettingCard
            title="Platform commission"
            description="Customer-paid commission on accepted errands and tasker-service bookings. Enter a percentage from 0 to 100."
          >
            <div className="space-y-2">
              <div className="relative">
                <input
                  id="commissionRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  inputMode="decimal"
                  value={settings.commissionRate}
                  onChange={(event) => {
                    const value = event.target.value
                    updateSetting('commissionRate', value === '' ? 0 : Math.min(100, Math.max(0, Number(value))))
                  }}
                  className={inputClass + ' pr-10'}
                  aria-describedby="commissionRateHelp"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#315E9B]">%</span>
              </div>
              <p id="commissionRateHelp" className="text-xs text-[#718096]">
                Current rate · applies to agreed prices of ₦1,000 and above
              </p>
            </div>
          </SettingCard>

          <SettingCard
            title="Errands below ₦1,000"
            description="No platform commission is charged below this threshold. The tasker receives the full agreed fee."
          >
            <span className="font-semibold text-[#182D4C]">
              0% commission
            </span>
          </SettingCard>

          <SettingCard
            title="Customer payment deadline"
            description="The customer has 15 minutes after accepting a tasker offer to pay the platform commission."
          >
            <span className="font-semibold text-[#182D4C]">15 minutes</span>
          </SettingCard>
          <SettingCard
            title="Payment processing fees"
            description="Paystack processing fees are absorbed by Erranders."
          >
            <span className="font-semibold text-[#182D4C]">
              Platform responsibility
            </span>
          </SettingCard>

          <div className="mt-4 rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] p-4">
            <p className="text-sm leading-6 text-[#64748B]">
              Financial policies are protected settings. Actual
              commission calculations and payment enforcement must
              happen securely on the backend, not in the browser.
            </p>
          </div>
        </Section>

        {/* Save actions */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E1E8F0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#182D4C]">
              Save platform settings
            </p>

            <p className="mt-1 text-sm text-[#718096]">
              Changes are stored locally in this demo browser.
            </p>

            {saved && (
              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-green-700">
                <Check size={16} />
                Demo settings saved successfully.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE4EF] px-5 py-3 text-sm font-semibold text-[#52647D] transition hover:bg-[#F4F7FB]"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#315E9B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244A7D]"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </div>

        {/* Demo warning */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm leading-6 text-blue-800">
            <strong>Demo mode:</strong> These settings only affect
            this browser. They are not connected to a live database
            and will not change the actual platform configuration.
          </p>
        </div>

      </div>
    </DashboardLayout>
  )
}