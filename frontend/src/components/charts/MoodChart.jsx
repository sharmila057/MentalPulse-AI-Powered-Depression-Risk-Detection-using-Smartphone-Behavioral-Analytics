import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const score = payload[0]?.value
  const emoji = score >= 8 ? '😊' : score >= 6 ? '🙂' : score >= 4 ? '😐' : '😔'
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-sm shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-blue-400 font-medium">{emoji} Mood: {score}/10</p>
    </div>
  )
}

export default function MoodChart({ entries }) {
  const data = [...entries]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .slice(-14)
    .map(e => ({
      date: format(new Date(e.created_at), 'MMM d'),
      mood: e.mood_score,
    }))
    .filter(d => d.mood != null)

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="section-title">😊 Mood Trends</h3>
        <p className="section-subtitle">Self-reported daily mood score (1–10)</p>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No mood data recorded yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#60a5fa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3a52" />
            <XAxis dataKey="date" tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 10]} tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="mood" stroke="#60a5fa" strokeWidth={2.5} fill="url(#moodGrad)" dot={{ fill: '#60a5fa', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
