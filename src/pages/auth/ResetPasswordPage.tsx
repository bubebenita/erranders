import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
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

    setSubmitting(true)
    try {
      await updatePassword(password)
      setNotice('Your password has been updated. You can now sign in with your new password.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your password. Open the latest reset link and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <section className="w-full max-w-md border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#252925]">errandas<span className="text-[#78916A]">.</span></Link>
        <h1 className="mt-10 text-3xl font-semibold tracking-tight text-[#252925]">Choose a new password</h1>
        <p className="mt-2 text-sm leading-6 text-[#737B73]">Set a new password for your Errandas account.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold">New password</label>
            <input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Confirm new password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {notice && <div role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800"><p>{notice}</p><button type="button" onClick={() => navigate('/login', { replace: true })} className="mt-2 font-semibold underline">Go to sign in</button></div>}
          <button type="submit" disabled={submitting || Boolean(notice)} className="w-full rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white hover:bg-[#244248] disabled:opacity-60">{submitting ? 'Updating…' : 'Update password'}</button>
        </form>
      </section>
    </main>
  )
}
