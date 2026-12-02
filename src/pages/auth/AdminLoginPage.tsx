import { Link } from 'react-router-dom'
import { ArrowLeft, LockKeyhole, ShieldAlert } from 'lucide-react'

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F7FC] px-5 py-12 text-[#182D4C]">
      <div className="pointer-events-none absolute -left-32 -top-36 h-96 w-96 rounded-full border-[52px] border-[#DCE8F7]" />
      <div className="pointer-events-none absolute -bottom-44 -right-28 h-[30rem] w-[30rem] rounded-full border-[60px] border-[#E5EDF8]" />

      <div className="relative z-10 w-full max-w-[460px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#52647D] transition hover:text-[#174EA6]"
        >
          <ArrowLeft size={16} />
          Back to Errandas
        </Link>

        <section className="mt-7 overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-[0_24px_70px_rgba(16,42,86,0.10)]">
          <div className="bg-[#102A56] px-7 py-8 text-white sm:px-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-100">
              <LockKeyhole size={25} />
            </div>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[2px] text-blue-200">
              Restricted workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-1px]">
              Admin sign in
            </h1>
            <p className="mt-2 max-w-xs text-sm leading-6 text-blue-100/80">
              Administrator access is being secured.
            </p>
          </div>

          <div className="px-7 py-8 sm:px-9 sm:py-9">
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
            >
              <ShieldAlert size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  Admin sign-in temporarily disabled
                </p>
                <p className="mt-1 text-sm leading-6 text-amber-900/80">
                  The previous login used demo access and was not secure.
                  Admin access will return after real authentication and
                  server-side administrator permissions are configured.
                </p>
              </div>
            </div>
          </div>
        </section>

        <p className="mt-5 text-center text-xs text-[#8795A8]">
          Errandas Administration
        </p>
      </div>
    </main>
  )
}
