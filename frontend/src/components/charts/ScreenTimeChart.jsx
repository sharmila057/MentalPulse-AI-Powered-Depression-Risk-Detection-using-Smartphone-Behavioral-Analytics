import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { format } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-sm shadow-xl">
      <p className="text-slate-400 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value?.toFixed(1)}h
        </p>
      ))}
    </div>
  )
}

export default function ScreenTimeChart({ entries }) {
  const data = [...entries]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .slice(-10)
    .map(e => ({
      date: format(new Date(e.created_at), 'MMM d'),
      'Social Media': e.social_media_hours,
      'Productivity': e.productivity_hours,
      'Other': e.screen_time_hours != null && e.social_media_hours != null && e.productivity_hours != null
        ? Math.max(0, e.screen_time_hours - e.social_media_hours - e.productivity_hours)
        : null,
    }))
    .filter(d => d['Social Media'] != null || d['Productivity'] != null)

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="section-title">📱 Screen Time Breakdown</h3>
        <p className="section-subtitle">Daily hours by category</p>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No screen time data recorded</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3a52" />
            <XAxis dataKey="date" tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#8ba3c7' }} />
            <Bar dataKey="Social Media" fill="#d97706" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Productivity" fill="#4a8a4c" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Other" fill="#475569" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
