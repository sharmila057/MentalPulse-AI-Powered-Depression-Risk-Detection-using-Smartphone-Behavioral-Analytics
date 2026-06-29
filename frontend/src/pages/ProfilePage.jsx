import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { format } from 'date-fns'
import api from '../utils/api'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const [name, setName]     = useState(user?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg]       = useState('')

  const saveProfile = async () => {
    setSaving(true)
    setMsg('')
    try {
      await api.put(`/auth/me?full_name=${encodeURIComponent(name)}`)
      setMsg('Profile updated successfully!')
      const stored = JSON.parse(localStorage.getItem('mp_user') || '{}')
      stored.full_name = name
      localStorage.setItem('mp_user', JSON.stringify(stored))
    } catch {
      setMsg('Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Profile</h1>
        <p className="text-slate-400 mt-1">Manage your account settings.</p>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 bg-gradient-to-br from-sage-500 to-sage-700 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl shadow-lg flex-shrink-0">
          {(user?.full_name || user?.email || '?')[0].toUpperCase()}
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">{user?.full_name || 'User'}</h2>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <p className="text-slate-600 text-xs mt-1">
            Member since {user?.created_at ? format(new Date(user.created_at), 'MMMM yyyy') : '—'}
          </p>
        </div>
      </div>

      {/* Edit profile */}
      <div className="card space-y-4">
        <h3 className="font-display font-semibold text-slate-100">Edit Profile</h3>

        {msg && (
          <div className={`rounded-xl px-4 py-3 text-sm border ${msg.includes('success') ? 'bg-sage-950/50 border-sage-800 text-sage-300' : 'bg-red-950/50 border-red-800 text-red-300'}`}>
            {msg}
          </div>
        )}

        <div>
          <label className="label">Full Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="Your name" />
        </div>
        <div>
          <label className="label">Email Address</label>
          <input type="email" value={user?.email || ''} disabled className="input-field opacity-50 cursor-not-allowed" />
          <p className="text-slate-600 text-xs mt-1">Email cannot be changed.</p>
        </div>
        <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</> : 'Save Changes'}
        </button>
      </div>

      {/* Privacy section */}
      <div className="card space-y-3 bg-slate-900/40">
        <h3 className="font-display font-semibold text-slate-100 flex items-center gap-2">🔒 Privacy & Data</h3>
        {[
          'Your behavioral data is anonymized and never linked to personally identifiable information.',
          'MentalPulse does not sell your data to any third parties.',
          'All data is encrypted in transit and at rest.',
          'You can request full data deletion at any time.',
        ].map(p => (
          <div key={p} className="flex items-start gap-3 text-sm text-slate-400">
            <span className="text-sage-500 mt-0.5 flex-shrink-0">✓</span>
            <span>{p}</span>
          </div>
        ))}
      </div>

      {/* Danger zone */}
      <div className="card border-red-900/50 space-y-3">
        <h3 className="font-display font-semibold text-red-400">Danger Zone</h3>
        <p className="text-slate-400 text-sm">Sign out from your MentalPulse account on this device.</p>
        <button onClick={logout} className="btn-danger text-sm">Sign Out →</button>
      </div>
    </div>
  )
}
