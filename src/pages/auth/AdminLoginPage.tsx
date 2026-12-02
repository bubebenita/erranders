import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

export default function AdminLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const role = await login(email, password)
      if (role !== 'admin') {
        throw new Error('This account is not authorised for the admin workspace.')
      }
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator sign-in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F4F7FC] px-5 py-12 text-[#182D4C]">
      <div className="pointer-events-none absolute -left-32 -top-36 h-96 w-96 rounded-full border-[52px] border-[#DCE8F7]" />
      <div className="pointer-events-none absolute -bottom-44 -right-28 h-[30rem] w-[30rem] rounded-full border-[60px] border-[#E5EDF8]" />

      <div className="relative z-10 w-full max-w-[460px]">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52647D] transition hover:text-[#174EA6]">
          <ArrowLeft size={16} /> Back to Errandas
        </Link>

        <section className="mt-7 overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-[0_24px_70px_rgba(16,42,86,0.10)]">
          <div className="relative overflow-hidden bg-[#102A56] px-7 py-8 text-white sm:px-9">
            <div className="relative z-10">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-100">
                <ShieldCheck size={25} />
              </div>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[2px] text-blue-200">Restricted workspace</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-1px]">Admin sign in</h1>
              <p className="mt-2 max-w-xs text-sm leading-6 text-blue-100/80">
                Use your authorised administrator account to manage Errandas.
              </p>
            </div>
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-white/5" />
          </div>

          <div className="px-7 py-8 sm:px-9 sm:py-9">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-[#34445C]">Administrator email</label>
                <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-4 py-3.5 text-sm text-[#182D4C] outline-none transition placeholder:text-[#9AA8BA] focus:border-[#315E9B] focus:ring-4 focus:ring-[#315E9B]/10" />
              </div>

              <div>
                <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-[#34445C]">Password</label>
                <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" className="w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-4 py-3.5 text-sm text-[#182D4C] outline-none transition placeholder:text-[#9AA8BA] focus:border-[#315E9B] focus:ring-4 focus:ring-[#315E9B]/10" />
              </div>

              {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#174EA6] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103C82] disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? 'Signing in…' : 'Continue to dashboard'} <ArrowRight size={17} />
              </button>
            </form>

            <div className="mt-7 flex items-start gap-3 border-t border-[#EDF1F6] pt-5">
              <LockKeyhole size={16} className="mt-0.5 shrink-0 text-[#5276A5]" />
              <p className="text-xs leading-5 text-[#718096]">
                Only accounts assigned the administrator role in the database can enter this workspace.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
