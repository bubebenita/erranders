import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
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
      await login(email, password, 'admin')
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-5 py-12 text-[#182D4C]">
      <div className="w-full max-w-[460px]">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52647D] hover:text-[#174EA6]"><ArrowLeft size={16} /> Back to Errandas</Link>
        <section className="mt-7 overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-[0_24px_70px_rgba(16,42,86,0.10)]">
          <div className="bg-[#102A56] px-7 py-8 text-white sm:px-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-100"><LockKeyhole size={25} /></div>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[2px] text-blue-200">Restricted workspace</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-1px]">Admin sign in</h1>
            <p className="mt-2 text-sm leading-6 text-blue-100/80">Sign in with your authorized administrator account.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5 px-7 py-8 sm:px-9 sm:py-9">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="admin-email" type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-lg border border-[#DCE5F2] px-4 py-3 text-sm outline-none focus:border-[#174EA6]" />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold">Password</label>
              <input id="admin-password" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-lg border border-[#DCE5F2] px-4 py-3 text-sm outline-none focus:border-[#174EA6]" />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-[#102A56] py-3.5 text-sm font-semibold text-white hover:bg-[#183B70] disabled:opacity-60">{submitting ? 'Signing in…' : 'Sign in as admin'}</button>
          </form>
        </section>
      </div>
    </main>
  )
}
