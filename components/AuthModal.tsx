'use client'
import { useState, useEffect, type FormEvent } from 'react'
import { useAuth } from './AuthProvider'
import { createClient } from '../lib/supabase'

export default function AuthModal() {
  const { authModalOpen, closeAuthModal } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') closeAuthModal() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeAuthModal])

  if (!authModalOpen) return null

  async function handleGitHub() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin },
    })
    if (error) setError(error.message)
  }

  async function handleSignIn(e: FormEvent) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); return }
    closeAuthModal()
  }

  async function handleSignUp() {
    if (!email || !password) { setError('Enter email and password first.'); return }
    setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); return }
    setSuccessMsg('Check your email to confirm your account.')
  }

  return (
    <div
      className="auth-backdrop"
      style={{ display: 'flex' }}
      onClick={e => { if (e.target === e.currentTarget) closeAuthModal() }}
    >
      <div className="auth-modal">
        <button className="auth-close" onClick={closeAuthModal}>×</button>
        <p className="auth-title">Sign in to BE Skill Tree</p>
        <button className="auth-github-btn" onClick={handleGitHub}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          Continue with GitHub
        </button>
        <div className="auth-divider"><span>or</span></div>
        <form onSubmit={handleSignIn}>
          <input className="auth-input" type="email" placeholder="Email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <input className="auth-input" type="password" placeholder="Password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          <div className="auth-email-btns">
            <button type="submit" className="auth-submit-btn">Sign in</button>
            <button type="button" className="auth-create-btn" onClick={handleSignUp}>Create account</button>
          </div>
          {error && <p className="auth-error" style={{ color: '#c64545' }}>{error}</p>}
          {successMsg && <p className="auth-error" style={{ color: 'var(--teal)' }}>{successMsg}</p>}
        </form>
      </div>
    </div>
  )
}
