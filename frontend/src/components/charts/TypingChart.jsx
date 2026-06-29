import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-sm shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value?.toFixed(1)}{p.name === 'WPM' ? ' wpm' : '%'}
        </p>
      ))}
    </div>
  )
}

export default function TypingChart({ entries }) {
  const data = [...entries]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .slice(-14)
    .map(e => ({
      date: format(new Date(e.created_at), 'MMM d'),
      WPM: e.typing_wpm,
      Accuracy: e.typing_accuracy,
    }))
    .filter(d => d.WPM != null)

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="section-title">⌨️ Typing Performance Trends</h3>
        <p className="section-subtitle">WPM & accuracy over time — cognitive state indicator</p>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No typing test data yet — take a test!</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3a52" />
            <XAxis dataKey="date" tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="WPM" stroke="#60a5fa" strokeWidth={2.5} dot={{ r: 3, fill: '#60a5fa' }} />
            <Line type="monotone" dataKey="Accuracy" stroke="#a78bfa" strokeWidth={2.5} dot={{ r: 3, fill: '#a78bfa' }} strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
