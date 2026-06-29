import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import SleepChart from '../components/charts/SleepChart'
import ScreenTimeChart from '../components/charts/ScreenTimeChart'
import TypingChart from '../components/charts/TypingChart'
import MoodChart from '../components/charts/MoodChart'
import RiskGauge from '../components/dashboard/RiskGauge'
import StatCard from '../components/dashboard/StatCard'

export default function DashboardPage() {
  const { user } = useAuth()
  const [entries, setEntries]     = useState([])
  const [summary, setSummary]     = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [entRes, sumRes] = await Promise.all([
          api.get('/behavioral/entries?days=14'),
          api.get('/behavioral/summary?days=7'),
        ])
        setEntries(entRes.data)
        setSummary(sumRes.data)

        const predRes = await api.get('/prediction/latest').catch(() => null)
        if (predRes) setPrediction(predRes.data)
      } catch (_) {}
      finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-sage-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-100">
            {greeting()}, {user?.full_name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-slate-400 mt-1">Here's your behavioral health overview for the past 7 days.</p>
        </div>
        <Link to="/collect" className="btn-primary text-sm flex items-center gap-2">
          <span>＋</span> Log Today
        </Link>
      </div>

      {/* No data CTA */}
      {entries.length === 0 && (
        <div className="card text-center py-16 border-dashed border-slate-600">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-display text-xl font-semibold text-slate-200 mb-2">No data yet</h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">Start logging your daily behavioral data to unlock insights, trends, and risk analysis.</p>
          <Link to="/collect" className="btn-primary inline-flex">Log Your First Entry →</Link>
        </div>
      )}

      {entries.length > 0 && (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon="🌙" label="Avg Sleep" value={summary?.avg_sleep_hours ? `${summary.avg_sleep_hours}h` : '—'} sub="past 7 days" color="sage" />
            <StatCard icon="📱" label="Screen Time" value={summary?.avg_screen_time ? `${summary.avg_screen_time}h` : '—'} sub="daily average" color="amber" />
            <StatCard icon="😊" label="Avg Mood" value={summary?.avg_mood ? `${summary.avg_mood}/10` : '—'} sub="self-reported" color="blue" />
            <StatCard icon="👣" label="Avg Steps" value={summary?.avg_steps ? Math.round(summary.avg_steps).toLocaleString() : '—'} sub="daily average" color="purple" />
          </div>

          {/* Risk + charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <RiskGauge prediction={prediction} />
            </div>
            <div className="lg:col-span-2">
              <SleepChart entries={entries} />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <ScreenTimeChart entries={entries} />
            <MoodChart entries={entries} />
          </div>

          <TypingChart entries={entries} />
        </>
      )}

      {/* Privacy notice */}
      <div className="border border-slate-700 rounded-xl px-5 py-4 bg-slate-900/40 flex gap-3 items-start text-sm text-slate-400">
        <span className="text-lg">🔒</span>
        <div>
          <strong className="text-slate-300">Privacy First.</strong> All your behavioral data is anonymized and encrypted. MentalPulse never collects personally identifiable health information or shares your data with third parties.
        </div>
      </div>
    </div>
  )
}
