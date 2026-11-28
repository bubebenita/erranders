import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../lib/authUtils'
import type { UserRole } from '../../types/auth'

type PublicRole = Exclude<UserRole, 'admin'>

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [role, setRole] = useState<PublicRole>('customer')
  const [error, setError] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      login(email, role)
      navigate(getDashboardPath(role))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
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
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EBE2] text-[#31545A]">
            <LockKeyhole size={23} />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#252925]">
            Welcome back.
          </h1>

          <p className="mt-2 text-sm text-[#737B73]">
            Sign in to continue with Erranders.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                Email address
              </label>

              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your demo email"
                className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]"
              />
            </div>

            <div>
              <label htmlFor="role" className="mb-2 block text-sm font-semibold">
                Account type
              </label>

              <select
                id="role"
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as PublicRole)
                }
                className="w-full border border-[#DDE1D8] bg-white px-4 py-3 text-sm outline-none focus:border-[#31545A]"
              >
                <option value="customer">Customer</option>
                <option value="tasker">Tasker</option>
                <option value="business">Business owner</option>
              </select>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white transition hover:bg-[#244248]"
            >
              Sign in <ArrowRight size={17} />
            </button>
          </form>

          <div className="mt-7 border-t border-[#EEF0EA] pt-6">
            <p className="text-center text-sm text-[#737B73]">
              New to Erranders?{' '}
              <Link to="/signup" className="font-semibold text-[#31545A]">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-[#858C83]">
          Demo mode · No real accounts or payments
        </p>
      </div>
    </main>
  )
}