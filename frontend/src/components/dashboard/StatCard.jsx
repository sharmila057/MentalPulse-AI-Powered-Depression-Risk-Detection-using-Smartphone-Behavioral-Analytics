const colorMap = {
  sage:   'from-sage-900/40 to-sage-900/10 border-sage-800/60 text-sage-400',
  amber:  'from-amber-900/40 to-amber-900/10 border-amber-800/60 text-amber-400',
  blue:   'from-blue-900/40 to-blue-900/10 border-blue-800/60 text-blue-400',
  purple: 'from-purple-900/40 to-purple-900/10 border-purple-800/60 text-purple-400',
  red:    'from-red-900/40 to-red-900/10 border-red-800/60 text-red-400',
}

export default function StatCard({ icon, label, value, sub, color = 'sage' }) {
  const cls = colorMap[color] || colorMap.sage
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-5 ${cls}`}>
      <div className="text-2xl mb-3">{icon}</div>
      <div className="font-display text-2xl font-bold text-slate-100 mb-0.5">{value}</div>
      <div className="text-slate-300 text-sm font-medium">{label}</div>
      <div className="text-slate-500 text-xs mt-1">{sub}</div>
    </div>
  )
}
