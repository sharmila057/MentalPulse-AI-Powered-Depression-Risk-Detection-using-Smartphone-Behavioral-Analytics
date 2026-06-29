import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'

const PRIORITY_BADGE = {
  high:   'bg-red-900/40 text-red-300 border-red-800/60',
  medium: 'bg-amber-900/40 text-amber-300 border-amber-800/60',
  low:    'bg-sage-900/40 text-sage-300 border-sage-800/60',
}

const CATEGORY_COLOR = {
  sleep:        'border-l-blue-500',
  screen:       'border-l-amber-500',
  activity:     'border-l-sage-500',
  mindfulness:  'border-l-purple-500',
  social:       'border-l-pink-500',
  professional: 'border-l-red-500',
  crisis:       'border-l-red-600',
}

export default function RecommendationsPage() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/recommendations')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const riskLabels = { low: { label: 'Low Risk', color: 'text-sage-400', bg: 'bg-sage-900/30 border-sage-700' },
                       medium: { label: 'Medium Risk', color: 'text-amber-400', bg: 'bg-amber-900/30 border-amber-700' },
                       high: { label: 'High Risk', color: 'text-red-400', bg: 'bg-red-900/30 border-red-700' } }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-sage-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Could not load recommendations.</p>
      <Link to="/collect" className="btn-primary mt-4 inline-flex">Log Data First</Link>
    </div>
  )

  const rc = riskLabels[data.risk_level] || riskLabels.low
  const highPriority = data.recommendations.filter(r => r.priority === 'high')
  const otherRecs    = data.recommendations.filter(r => r.priority !== 'high')

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Personalized Recommendations</h1>
        <p className="text-slate-400 mt-1">AI-driven wellness advice based on your behavioral risk profile.</p>
      </div>

      {/* Risk banner */}
      <div className={`rounded-2xl border p-5 ${rc.bg} flex items-center gap-4`}>
        <div className="text-3xl">{data.risk_level === 'high' ? '🚨' : data.risk_level === 'medium' ? '⚠️' : '✅'}</div>
        <div>
          <p className="text-slate-400 text-sm">Based on your current risk profile:</p>
          <p className={`font-display text-xl font-bold ${rc.color}`}>{rc.label} — Personalized Plan Active</p>
        </div>
        <Link to="/prediction" className="ml-auto btn-secondary text-sm flex-shrink-0">Update Risk →</Link>
      </div>

      {/* High priority */}
      {highPriority.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse-slow" /> Priority Actions
          </h2>
          <div className="space-y-3">
            {highPriority.map((rec, i) => (
              <div key={i} className={`card border-l-4 ${CATEGORY_COLOR[rec.category] || 'border-l-slate-500'} hover:bg-slate-700/60 transition-colors`}>
                <div className="flex items-start gap-4">
                  <div className="text-3xl flex-shrink-0">{rec.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display font-semibold text-slate-100">{rec.title}</h3>
                      <span className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${PRIORITY_BADGE[rec.priority]}`}>
                        {rec.priority} priority
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">{rec.description}</p>
                    <span className="inline-block mt-2 text-xs text-slate-600 bg-slate-800 px-2 py-0.5 rounded-full capitalize">
                      {rec.category}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other recommendations */}
      {otherRecs.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">General Wellness Tips</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {otherRecs.map((rec, i) => (
              <div key={i} className={`card border-l-4 ${CATEGORY_COLOR[rec.category] || 'border-l-slate-500'} hover:bg-slate-700/60 transition-colors`}>
                <div className="flex items-start gap-3">
                  <div className="text-2xl flex-shrink-0">{rec.icon}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-semibold text-slate-100 text-sm">{rec.title}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${PRIORITY_BADGE[rec.priority]}`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">{rec.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Emergency resources */}
      {data.risk_level === 'high' && (
        <div className="card border-red-800 bg-red-950/30">
          <h3 className="font-display font-semibold text-red-300 mb-3 flex items-center gap-2">
            🆘 Crisis Support Resources
          </h3>
          <div className="space-y-2 text-sm">
            {[
              { label: 'iCall (India)',              val: '9152987821' },
              { label: 'Vandrevala Foundation',       val: '1860-2662-345' },
              { label: 'NIMHANS Helpline',            val: '080-46110007' },
              { label: 'International Crisis Lines',  val: 'findahelpline.com' },
            ].map(({ label, val }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-red-900/40 last:border-0">
                <span className="text-slate-400">{label}</span>
                <span className="font-mono text-red-300 font-medium">{val}</span>
              </div>
            ))}
          </div>
          <p className="text-red-400/70 text-xs mt-3">Available 24/7. Please reach out — you are not alone.</p>
        </div>
      )}
    </div>
  )
}
