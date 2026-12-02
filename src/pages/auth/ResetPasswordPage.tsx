import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError(sessionError.message)
      setHasRecoverySession(Boolean(data.session))
      setChecking(false)
    })
    return () => { active = false }
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password.length < 8) {
      setError('Use at least 8 characters for your new password.')
      return
    }
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSaving(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      await supabase.auth.signOut()
      setMessage('Your password has been updated. You can now sign in with your new password.')
      window.setTimeout(() => navigate('/login', { replace: true }), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F0] px-5 py-12">
      <section className="w-full max-w-md border border-[#DFE2D9] bg-white p-7 shadow-sm sm:p-10">
        <Link to="/" className="text-xl font-bold tracking-tight text-[#252925]">errandas<span className="text-[#78916A]">.</span></Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">Reset your password.</h1>
        <p className="mt-2 text-sm text-[#737B73]">Choose a new password for your Errandas account.</p>

        {checking ? (
          <p className="mt-7 text-sm text-[#737B73]" role="status">Checking your reset link…</p>
        ) : hasRecoverySession ? (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-semibold">New password</label>
              <input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Confirm new password</label>
              <input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full border border-[#DDE1D8] px-4 py-3 text-sm outline-none focus:border-[#31545A]" />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {message && <p role="status" className="text-sm text-green-700">{message}</p>}
            <button type="submit" disabled={saving} className="w-full rounded-lg bg-[#31545A] py-4 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        ) : (
          <div className="mt-7 space-y-4">
            <p role="alert" className="text-sm text-red-600">{error || 'This password reset link is invalid or has expired. Request a new one from the sign-in page.'}</p>
            <Link to="/login" className="inline-block text-sm font-semibold text-[#31545A] underline">Return to sign in</Link>
          </div>
        )}
      </section>
    </main>
  )
}
