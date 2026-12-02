import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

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
      navigate(getDashboardPath(role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Check your details and try again.')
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
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EBE2] text-[#31545A]">
            <LockKeyhole size={23} />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#252925]">Welcome back.</h1>
          <p className="mt-2 text-sm text-[#737B73]">Sign in to continue with Errandas.</p>

          {searchParams.get('verified') === '1' && (
            <p role="status" className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">
              Email verified. You can now sign in.
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
              <div className="mt-2 text-right">
                <Link to="/forgot-password" className="text-sm font-semibold text-[#31545A] hover:underline">Forgot password?</Link>
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white transition hover:bg-[#244248] disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} />
            </button>
          </form>

          <div className="mt-7 border-t border-[#EEF0EA] pt-6">
            <p className="text-center text-sm text-[#737B73]">
              New to Errandas? <Link to="/signup" className="font-semibold text-[#31545A]">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
