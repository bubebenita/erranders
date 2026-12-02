import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

type PublicRole = Exclude<UserRole, 'admin'>

export default function SignupPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<PublicRole>('customer')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')

    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions to create an account.')
      return
    }

    setSubmitting(true)
    try {
      const result = await register(name, email, password, role, acceptedTerms)
      if (result.emailConfirmationRequired) {
        setNotice('Your account has been created. Check your inbox for the verification link before signing in.')
        return
      }
      navigate(getDashboardPath(role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#252925]">
          errandas<span className="text-[#78916A]">.</span>
        </Link>

        <div className="mt-10 border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
          <h1 className="text-3xl font-semibold tracking-tight">Join Errandas.</h1>
          <p className="mt-2 text-sm text-[#737B73]">
            Create your account to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold">Full name</label>
              <input id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="role" className="mb-2 block text-sm font-semibold">I want to join as a</label>
              <select id="role" value={role} onChange={(event) => setRole(event.target.value as PublicRole)} className="w-full border border-[#DDE1D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#31545A]">
                <option value="customer">Customer</option>
                <option value="tasker">Tasker</option>
                <option value="business">Business owner</option>
              </select>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Confirm password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <label className="flex items-start gap-3 text-sm leading-6 text-[#596159]">
              <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#31545A]" />
              <span>I agree to the <Link to="/terms" target="_blank" className="font-semibold text-[#31545A] underline">Terms and Conditions</Link>.</span>
            </label>

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white transition hover:bg-[#244248] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-7 border-t border-[#EEF0EA] pt-6 text-center text-sm text-[#737B73]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#31545A]">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
