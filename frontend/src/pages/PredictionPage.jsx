import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import api from '../utils/api'
import { format } from 'date-fns'

const RISK_CONFIG = {
  low:    { color: '#4a8a4c', label: 'Low Risk',    emoji: '✅', desc: 'Behavioral patterns suggest a healthy mental state. Keep up your good habits!' },
  medium: { color: '#d97706', label: 'Medium Risk', emoji: '⚠️', desc: 'Some concerning patterns detected. Review recommendations and consider lifestyle adjustments.' },
  high:   { color: '#dc2626', label: 'High Risk',   emoji: '🚨', desc: 'Significant behavioral risk signals detected. Please review personalized recommendations and consider professional support.' },
}

const PIE_COLORS = ['#4a8a4c', '#d97706', '#dc2626']

export default function PredictionPage() {
  const [predictions, setPredictions] = useState([])
  const [latest, setLatest]           = useState(null)
  const [running, setRunning]         = useState(false)
  const [error, setError]             = useState('')
  const [entryCount, setEntryCount]   = useState(0)

  useEffect(() => {
    const load = async () => {
      try {
        const [histRes, sumRes] = await Promise.all([
          api.get('/prediction/history?limit=20'),
          api.get('/behavioral/summary?days=7'),
        ])
        setPredictions(histRes.data)
        if (histRes.data.length > 0) setLatest(histRes.data[0])
        setEntryCount(sumRes.data.count || 0)
      } catch (_) {}
    }
    load()
  }, [])

  const runPrediction = async () => {
    setRunning(true)
    setError('')
    try {
      const { data } = await api.post('/prediction/predict', { days: 7 })
      setLatest(data)
      setPredictions(prev => [data, ...prev])
    } catch (e) {
      setError(e.response?.data?.detail || 'Prediction failed. Make sure you have behavioral data logged.')
    } finally {
      setRunning(false)
    }
  }

  // Distribution pie data
  const distribution = predictions.reduce((acc, p) => {
    acc[p.risk_level] = (acc[p.risk_level] || 0) + 1
    return acc
  }, {})
  const pieData = [
    { name: 'Low',    value: distribution.low    || 0 },
    { name: 'Medium', value: distribution.medium || 0 },
    { name: 'High',   value: distribution.high   || 0 },
  ].filter(d => d.value > 0)

  const cfg = latest ? RISK_CONFIG[latest.risk_level] : null

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Risk Analysis</h1>
        <p className="text-slate-400 mt-1">AI-powered depression risk detection using Random Forest + LSTM models.</p>
      </div>

      {/* Run button */}
      <div className="card text-center py-10">
        <div className="text-5xl mb-4">⬡</div>
        <h2 className="font-display text-xl font-semibold text-slate-100 mb-2">Run AI Analysis</h2>
        <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
          Analyzes your last 7 days of behavioral data using two ML models.
          {entryCount === 0 && ' Log behavioral data first to enable analysis.'}
        </p>
        <button
          onClick={runPrediction}
          disabled={running || entryCount === 0}
          className="btn-primary px-10 py-3 text-base flex items-center gap-2 mx-auto"
        >
          {running ? (
            <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing…</>
          ) : '🔍 Analyze My Data'}
        </button>
        {error && <div className="mt-4 bg-red-950/50 border border-red-800 text-red-300 rounded-xl px-4 py-3 text-sm max-w-md mx-auto">{error}</div>}
      </div>

      {/* Latest result */}
      {latest && cfg && (
        <div className="grid lg:grid-cols-2 gap-6 animate-slide-up">
          <div className={`card border-2`} style={{ borderColor: cfg.color + '60', background: cfg.color + '10' }}>
            <div className="flex items-start gap-4">
              <div className="text-5xl">{cfg.emoji}</div>
              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Latest Risk Assessment</p>
                <h3 className="font-display text-2xl font-bold text-slate-100">{cfg.label}</h3>
                <p className="text-slate-400 text-sm mt-2 leading-relaxed">{cfg.desc}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-400">Overall Confidence</span>
                  <span className="font-mono text-slate-200">{Math.round(latest.confidence_score * 100)}%</span>
                </div>
                <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${latest.confidence_score * 100}%`, backgroundColor: cfg.color }} />
                </div>
              </div>

              {latest.rf_score != null && (
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-400">Random Forest Score</span>
                    <span className="font-mono text-blue-400">{Math.round(latest.rf_score * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${latest.rf_score * 100}%` }} />
                  </div>
                </div>
              )}

              {latest.lstm_score != null && (
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-400">LSTM Trend Score</span>
                    <span className="font-mono text-purple-400">{Math.round(latest.lstm_score * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: `${latest.lstm_score * 100}%` }} />
                  </div>
                </div>
              )}
            </div>

            <p className="text-slate-600 text-xs mt-4">
              Generated: {format(new Date(latest.created_at), 'MMM d, yyyy h:mm a')}
            </p>
          </div>

          {/* Distribution pie */}
          {pieData.length > 0 && (
            <div className="card">
              <h3 className="section-title mb-1">Risk Distribution</h3>
              <p className="section-subtitle mb-4">Across all {predictions.length} analyses</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[['Low','Medium','High'].indexOf(pieData[i].name)]} />)}
                  </Pie>
                  <Tooltip formatter={(val, name) => [`${val} analyses`, name]} contentStyle={{ background: '#1a2332', border: '1px solid #2a3a52', borderRadius: '12px', color: '#e8f0fe' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#8ba3c7' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* History table */}
      {predictions.length > 0 && (
        <div className="card">
          <h3 className="section-title mb-4">Prediction History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-700">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Risk Level</th>
                  <th className="pb-3 font-medium">Confidence</th>
                  <th className="pb-3 font-medium">RF Score</th>
                  <th className="pb-3 font-medium">LSTM Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {predictions.slice(0, 10).map(p => {
                  const rc = RISK_CONFIG[p.risk_level]
                  return (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 text-slate-400 font-mono text-xs">{format(new Date(p.created_at), 'MMM d, h:mm a')}</td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium`}
                          style={{ background: rc.color + '20', color: rc.color, border: `1px solid ${rc.color}50` }}>
                          {rc.emoji} {rc.label}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-slate-300">{Math.round(p.confidence_score * 100)}%</td>
                      <td className="py-3 font-mono text-blue-400">{p.rf_score != null ? `${Math.round(p.rf_score * 100)}%` : '—'}</td>
                      <td className="py-3 font-mono text-purple-400">{p.lstm_score != null ? `${Math.round(p.lstm_score * 100)}%` : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Model info */}
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { title: 'Random Forest', color: 'blue', desc: 'Classifies current risk from 7 behavioral features. Trained on 1000+ synthetic behavioral samples with cross-validation.' },
          { title: 'LSTM Trend Analysis', color: 'purple', desc: 'Analyzes 7-day sequential patterns to detect declining mood or sleep trends that indicate worsening risk.' },
        ].map(({ title, color, desc }) => (
          <div key={title} className="card bg-slate-900/60">
            <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 bg-${color}-900/40 text-${color}-400 border border-${color}-800/60`}>
              ML Model
            </div>
            <h4 className="font-display font-semibold text-slate-100 mb-2">{title}</h4>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <p className="text-slate-600 text-xs text-center pb-4">
        ⚠️ MentalPulse is not a medical device. Risk scores are indicative only. Always consult a licensed mental health professional for diagnosis.
      </p>
    </div>
  )
}
