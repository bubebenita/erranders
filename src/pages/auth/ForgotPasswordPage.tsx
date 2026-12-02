import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setSubmitting(true)
    try {
      await sendPasswordReset(email)
      setNotice('If an account exists for that email, a password reset link will be sent to its inbox.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the reset email. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <section className="w-full max-w-md border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#252925]">errandas<span className="text-[#78916A]">.</span></Link>
        <h1 className="mt-10 text-3xl font-semibold tracking-tight text-[#252925]">Reset your password</h1>
        <p className="mt-2 text-sm leading-6 text-[#737B73]">Enter the email address linked to your Errandas account. We’ll send a reset link if the account exists.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
          <button type="submit" disabled={submitting} className="w-full rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white hover:bg-[#244248] disabled:opacity-60">{submitting ? 'Sending…' : 'Send reset link'}</button>
        </form>

        <p className="mt-7 text-center text-sm text-[#737B73]"><Link to="/login" className="font-semibold text-[#31545A] hover:underline">Back to sign in</Link></p>
      </section>
    </main>
  )
}
