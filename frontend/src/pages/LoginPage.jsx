import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-gradient-to-br from-sage-500 to-sage-700 rounded-2xl items-center justify-center mb-4 shadow-xl">
            <span className="font-display font-bold text-white text-2xl">M</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-100">Welcome back</h1>
          <p className="text-slate-400 text-sm mt-1">Sign in to MentalPulse</p>
        </div>

        <div className="card">
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-300 rounded-xl px-4 py-3 mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                name="email" type="email" autoComplete="email" required
                value={form.email} onChange={handle}
                className="input-field" placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                name="password" type="password" autoComplete="current-password" required
                value={form.password} onChange={handle}
                className="input-field" placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</>
              ) : 'Sign In →'}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-sage-400 hover:text-sage-300 font-medium">Create one →</Link>
        </p>
        <p className="text-center mt-4">
          <Link to="/" className="text-slate-600 text-xs hover:text-slate-500">← Back to home</Link>
        </p>
      </div>
    </div>
  )
}
