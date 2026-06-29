import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]     = useState({ full_name: '', email: '', password: '', confirm: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError("Passwords don't match"); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.email, form.password, form.full_name)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-gradient-to-br from-sage-500 to-sage-700 rounded-2xl items-center justify-center mb-4 shadow-xl">
            <span className="font-display font-bold text-white text-2xl">M</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-100">Create your account</h1>
          <p className="text-slate-400 text-sm mt-1">Start monitoring your mental wellness</p>
        </div>

        <div className="card">
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-300 rounded-xl px-4 py-3 mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input name="full_name" type="text" autoComplete="name"
                value={form.full_name} onChange={handle}
                className="input-field" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="label">Email address</label>
              <input name="email" type="email" autoComplete="email" required
                value={form.email} onChange={handle}
                className="input-field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label">Password</label>
              <input name="password" type="password" autoComplete="new-password" required
                value={form.password} onChange={handle}
                className="input-field" placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input name="confirm" type="password" autoComplete="new-password" required
                value={form.confirm} onChange={handle}
                className="input-field" placeholder="Repeat password" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</>
              ) : 'Create Account →'}
            </button>
          </form>

          <p className="text-slate-500 text-xs mt-4 text-center leading-relaxed">
            By creating an account you agree to our privacy-first data policy.<br />
            No sensitive personal data is ever sold or shared.
          </p>
        </div>

        <p className="text-center text-slate-400 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-sage-400 hover:text-sage-300 font-medium">Sign in →</Link>
        </p>
      </div>
    </div>
  )
}
