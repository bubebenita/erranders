import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

type PublicRole = Exclude<UserRole, 'admin'>

export default function SignupPage() {
  const { register, resendConfirmation } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<PublicRole>('customer')
  const [alsoTasker, setAlsoTasker] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const additionalRoles: PublicRole[] = alsoTasker
        ? [role === 'customer' ? 'tasker' : 'customer']
        : []
      const hasSession = await register(name, email, password, role, additionalRoles)
      if (hasSession) navigate(getDashboardPath(role))
      else setMessage('Account created. We sent a confirmation link to your email. Open that link to verify your address, then sign in here.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setMessage('')
    setResending(true)
    try {
      await resendConfirmation(email)
      setMessage('A new confirmation email has been requested. Check your inbox and spam folder.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend the confirmation email.')
    } finally {
      setResending(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-3 text-2xl font-bold tracking-tight text-[#252925]">
          <img src="/errandas-mark.svg" alt="" aria-hidden="true" className="brand-mark h-9 w-9" />
          errandas<span className="text-[#78916A]">.</span>
        </Link>

        <div className="mt-10 border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
          <h1 className="text-3xl font-semibold tracking-tight">Join Errandas.</h1>
          <p className="mt-2 text-sm text-[#737B73]">Create your account and get started.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold">Full name</label>
              <input id="name" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold">Confirm password</label>
              <input id="confirmPassword" type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="role" className="mb-2 block text-sm font-semibold">I want to join as a</label>
              <select id="role" value={role} onChange={(event) => setRole(event.target.value as PublicRole)} className="w-full border border-[#DDE1D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#31545A]">
                <option value="customer">Customer</option>
                <option value="tasker">Tasker</option>
                <option value="business">Business owner</option>
              </select>
            </div>

            {(role === 'customer' || role === 'tasker') && (
              <label className="flex items-start gap-3 rounded-xl border border-[#DFE2D9] bg-[#FAFAF7] p-4 text-sm">
                <input type="checkbox" checked={alsoTasker} onChange={(event) => setAlsoTasker(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#31545A]" />
                <span><strong className="block">Use one account as both a customer and tasker</strong><span className="mt-1 block text-xs leading-5 text-[#737B73]">Request help and offer services without creating another account.</span></span>
              </label>
            )}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {message && (
              <div role="status" className="space-y-2 rounded-lg bg-[#F0F4EC] p-3 text-sm text-[#31545A]">
                <p>{message}</p>
                <button type="button" onClick={handleResend} disabled={resending || !email.trim()} className="font-semibold underline disabled:opacity-50">
                  {resending ? 'Requesting email…' : 'Resend confirmation email'}
                </button>
              </div>
            )}

            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white transition hover:bg-[#244248] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-7 border-t border-[#EEF0EA] pt-6 text-center text-sm text-[#737B73]">
            Already have an account? <Link to="/login" className="font-semibold text-[#31545A]">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
