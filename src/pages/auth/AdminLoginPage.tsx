import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

export default function AdminLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      login(email, 'admin')
      navigate('/admin')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Administrator login failed.',
      )
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#252925]">
          erranders<span className="text-[#78916A]">.</span>
        </Link>

        <div className="mt-10 border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EBE2] text-[#31545A]">
            <ShieldCheck size={24} />
          </div>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#78916A]">
            Restricted access
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#252925]">
            Administration
          </h1>

          <p className="mt-2 text-sm text-[#737B73]">
            Sign in to access the Erranders administration workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold">
                Administrator email
              </label>

              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter administrator email"
                className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]"
              />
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
              Access dashboard
              <ArrowRight size={17} />
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-[#858C83]">
          Authorised administrators only.
        </p>
      </div>
    </main>
  )
}