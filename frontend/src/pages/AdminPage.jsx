import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import api from '../utils/api'

const PIE_COLORS = { low: '#4a8a4c', medium: '#d97706', high: '#dc2626' }

export default function AdminPage() {
  const { user } = useAuth()
  const [stats, setStats]   = useState(null)
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)

  if (!user?.is_admin) return <Navigate to="/dashboard" replace />

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/users')])
      .then(([s, u]) => { setStats(s.data); setUsers(u.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-sage-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const pieData = stats ? Object.entries(stats.risk_distribution).map(([k, v]) => ({ name: k, value: v })) : []
  const avgData = stats ? [
    { name: 'Sleep (h)', value: stats.avg_sleep },
    { name: 'Screen (h)', value: stats.avg_screen_time },
    { name: 'Mood /10', value: stats.avg_mood },
    { name: 'Steps /1k', value: Math.round(stats.avg_steps / 1000) },
  ] : []

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-100">Admin Panel</h1>
          <p className="text-slate-400 mt-1">Aggregated anonymous behavioral insights.</p>
        </div>
        <span className="ml-auto bg-red-900/40 border border-red-800 text-red-300 text-xs px-3 py-1 rounded-full font-medium">Admin Only</span>
      </div>

      {stats && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Users',       val: stats.total_users,       icon: '👥' },
              { label: 'Behavioral Entries', val: stats.total_entries,    icon: '📋' },
              { label: 'Predictions Run',   val: stats.total_predictions, icon: '⬡' },
              { label: 'Avg Mood Score',    val: `${stats.avg_mood}/10`,  icon: '😊' },
            ].map(({ label, val, icon }) => (
              <div key={label} className="card text-center">
                <div className="text-3xl mb-2">{icon}</div>
                <div className="font-display text-2xl font-bold text-slate-100">{val}</div>
                <div className="text-slate-500 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Risk distribution pie */}
            <div className="card">
              <h3 className="section-title mb-4">Risk Distribution</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((entry) => <Cell key={entry.name} fill={PIE_COLORS[entry.name] || '#475569'} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #2a3a52', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Avg behavioral metrics */}
            <div className="card">
              <h3 className="section-title mb-4">Platform Averages</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={avgData} margin={{ left: -20 }}>
                  <XAxis dataKey="name" tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #2a3a52', borderRadius: '12px' }} />
                  <Bar dataKey="value" fill="#4a8a4c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Users table */}
          <div className="card">
            <h3 className="section-title mb-4">Registered Users ({users.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 border-b border-slate-700">
                    <th className="pb-3 font-medium">ID (anonymized)</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 font-mono text-slate-500 text-xs">{u.id.slice(0, 8)}…</td>
                      <td className="py-3 text-slate-300">{u.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? 'bg-sage-900/50 text-sage-400' : 'bg-red-900/50 text-red-400'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 text-slate-400 text-xs font-mono">{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
