import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { format } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-sm shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-sage-400 font-medium">{payload[0]?.value?.toFixed(1)}h sleep</p>
    </div>
  )
}

export default function SleepChart({ entries }) {
  const data = [...entries]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .slice(-14)
    .map(e => ({
      date: format(new Date(e.created_at), 'MMM d'),
      sleep: e.sleep_hours,
    }))
    .filter(d => d.sleep != null)

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="section-title">🌙 Sleep Trends</h3>
          <p className="section-subtitle">Past 14 days — optimal range 7–9h</p>
        </div>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No sleep data recorded yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#4a8a4c" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#4a8a4c" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3a52" />
            <XAxis dataKey="date" tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 12]} tick={{ fill: '#8ba3c7', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={7} stroke="#4a8a4c" strokeDasharray="4 4" strokeOpacity={0.6} />
            <ReferenceLine y={9} stroke="#4a8a4c" strokeDasharray="4 4" strokeOpacity={0.6} />
            <Area type="monotone" dataKey="sleep" stroke="#4a8a4c" strokeWidth={2.5} fill="url(#sleepGrad)" dot={{ fill: '#4a8a4c', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
