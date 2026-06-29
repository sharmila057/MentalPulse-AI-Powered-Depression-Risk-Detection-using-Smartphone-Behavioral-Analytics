import { Link } from 'react-router-dom'
import { format } from 'date-fns'

const riskConfig = {
  low:    { color: 'text-sage-400',  bg: 'bg-sage-900/30',  border: 'border-sage-700', bar: 'bg-sage-500',  label: 'Low Risk',    emoji: '✅', pct: 20 },
  medium: { color: 'text-amber-400', bg: 'bg-amber-900/30', border: 'border-amber-700', bar: 'bg-amber-500', label: 'Medium Risk',  emoji: '⚠️', pct: 55 },
  high:   { color: 'text-red-400',   bg: 'bg-red-900/30',   border: 'border-red-700',  bar: 'bg-red-500',   label: 'High Risk',   emoji: '🚨', pct: 88 },
}

export default function RiskGauge({ prediction }) {
  if (!prediction) {
    return (
      <div className="card flex flex-col items-center justify-center h-full text-center gap-3 py-12">
        <div className="text-4xl">⬡</div>
        <p className="font-display font-semibold text-slate-200">No Prediction Yet</p>
        <p className="text-slate-500 text-sm">Log some data and run your first analysis.</p>
        <Link to="/prediction" className="btn-primary text-sm mt-2">Run Analysis →</Link>
      </div>
    )
  }

  const cfg = riskConfig[prediction.risk_level] || riskConfig.low
  const conf = Math.round(prediction.confidence_score * 100)

  return (
    <div className={`card border ${cfg.border} ${cfg.bg} flex flex-col gap-5`}>
      <div>
        <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Current Risk Level</p>
        <div className={`font-display text-3xl font-bold ${cfg.color} flex items-center gap-2`}>
          <span>{cfg.emoji}</span>
          <span>{cfg.label}</span>
        </div>
      </div>

      {/* Confidence bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-2">
          <span>Confidence Score</span>
          <span className="font-mono text-slate-300">{conf}%</span>
        </div>
        <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`}
            style={{ width: `${conf}%` }}
          />
        </div>
      </div>

      {/* Model scores */}
      {(prediction.rf_score != null || prediction.lstm_score != null) && (
        <div className="grid grid-cols-2 gap-3">
          {prediction.rf_score != null && (
            <div className="bg-slate-800/60 rounded-xl p-3 text-center">
              <div className="font-mono text-base font-medium text-slate-200">{Math.round(prediction.rf_score * 100)}%</div>
              <div className="text-slate-500 text-xs mt-0.5">Random Forest</div>
            </div>
          )}
          {prediction.lstm_score != null && (
            <div className="bg-slate-800/60 rounded-xl p-3 text-center">
              <div className="font-mono text-base font-medium text-slate-200">{Math.round(prediction.lstm_score * 100)}%</div>
              <div className="text-slate-500 text-xs mt-0.5">LSTM Trend</div>
            </div>
          )}
        </div>
      )}

      <div className="text-slate-500 text-xs">
        Last updated: {format(new Date(prediction.created_at), 'MMM d, h:mm a')}
      </div>

      <Link to="/prediction" className="btn-secondary text-sm text-center">
        Run New Analysis →
      </Link>
    </div>
  )
}
