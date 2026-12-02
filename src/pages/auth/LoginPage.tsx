import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

type PublicRole = Exclude<UserRole, 'admin'>

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<PublicRole>('customer')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sendingReset, setSendingReset] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      await login(email, password, role)
      navigate(getDashboardPath(role))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePasswordReset = async () => {
    setError('')
    setMessage('')
    if (!email.trim()) {
      setError('Enter your email address first, then request a password reset.')
      return
    }

    setSendingReset(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: `${window.location.origin}/reset-password` },
      )
      if (resetError) throw resetError
      setMessage('If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request a password reset.')
    } finally {
      setSendingReset(false)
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
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EBE2] text-[#31545A]"><LockKeyhole size={23} /></div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#252925]">Welcome back.</h1>
          <p className="mt-2 text-sm text-[#737B73]">Sign in to continue with Errandas.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
              <button type="button" onClick={handlePasswordReset} disabled={sendingReset} className="mt-2 text-sm font-semibold text-[#31545A] underline disabled:opacity-50">
                {sendingReset ? 'Sending reset link…' : 'Forgot password?'}
              </button>
            </div>

            <div>
              <label htmlFor="role" className="mb-2 block text-sm font-semibold">Account type</label>
              <select id="role" value={role} onChange={(event) => setRole(event.target.value as PublicRole)} className="w-full border border-[#DDE1D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#31545A]">
                <option value="customer">Customer</option>
                <option value="tasker">Tasker</option>
                <option value="business">Business owner</option>
              </select>
            </div>

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {message && <p role="status" className="rounded-lg bg-[#F0F4EC] p-3 text-sm text-[#31545A]">{message}</p>}

            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white transition hover:bg-[#244248] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-7 border-t border-[#EEF0EA] pt-6 text-center text-sm text-[#737B73]">
            New to Errandas? <Link to="/signup" className="font-semibold text-[#31545A]">Create an account</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
