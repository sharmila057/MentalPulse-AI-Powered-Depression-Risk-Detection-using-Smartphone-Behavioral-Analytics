import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import TypingTest from '../components/typing/TypingTest'

const STEPS = ['sleep', 'screen', 'activity', 'mood', 'typing', 'review']

const ACTIVITY_LEVELS = [
  { val: 'low',    label: 'Low',    desc: 'Mostly sedentary, little movement',  icon: '🛋️' },
  { val: 'medium', label: 'Medium', desc: 'Some walking or light exercise',     icon: '🚶' },
  { val: 'high',   label: 'High',   desc: 'Active — gym, run, sports, etc.',    icon: '🏃' },
]

export default function DataCollectionPage() {
  const navigate = useNavigate()
  const [step, setStep]       = useState(0)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    sleep_hours: 7,
    sleep_quality: 3,
    screen_time_hours: 4,
    social_media_hours: 1.5,
    productivity_hours: 2,
    steps_count: 6000,
    activity_level: 'medium',
    mood_score: 6,
    typing_wpm: null,
    typing_accuracy: null,
    typing_mistakes: null,
  })

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleTypingResult = (result) => {
    set('typing_wpm', result.wpm)
    set('typing_accuracy', result.accuracy)
    set('typing_mistakes', result.mistakes)
  }

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      await api.post('/behavioral/entry', form)
      setSuccess(true)
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const StepDots = () => (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((s, i) => (
        <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-sage-500' : i < step ? 'w-4 bg-sage-700' : 'w-4 bg-slate-700'}`} />
      ))}
      <span className="text-slate-500 text-xs ml-2">{step + 1} / {STEPS.length}</span>
    </div>
  )

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
      <div className="text-6xl mb-4">✅</div>
      <h2 className="font-display text-2xl font-bold text-slate-100 mb-2">Entry Saved!</h2>
      <p className="text-slate-400">Redirecting to dashboard…</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-slate-100">Log Today's Data</h1>
        <p className="text-slate-400 mt-1">Track your behavioral patterns to power your AI risk analysis.</p>
      </div>

      <div className="card">
        <StepDots />

        {/* STEP 0: Sleep */}
        {step === 0 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">🌙 Sleep Patterns</h2>
              <p className="text-slate-400 text-sm">Poor sleep is one of the strongest early depression indicators.</p>
            </div>
            <div>
              <label className="label">Sleep Duration: <span className="text-sage-400 font-semibold">{form.sleep_hours}h</span></label>
              <input type="range" min="0" max="12" step="0.5" value={form.sleep_hours} onChange={e => set('sleep_hours', +e.target.value)} className="w-full" />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>0h</span><span>6h</span><span>12h</span></div>
            </div>
            <div>
              <label className="label">Sleep Quality</label>
              <div className="flex gap-3">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => set('sleep_quality', n)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${form.sleep_quality === n ? 'bg-sage-700 border-sage-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-500'}`}>
                    {['😴','😫','😐','😊','🌟'][n-1]}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>Very Poor</span><span>Excellent</span></div>
            </div>
          </div>
        )}

        {/* STEP 1: Screen Time */}
        {step === 1 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">📱 Screen Time</h2>
              <p className="text-slate-400 text-sm">High screen time, especially social media, correlates with mood deterioration.</p>
            </div>
            {[
              { key: 'screen_time_hours', label: 'Total Screen Time', max: 16, unit: 'h' },
              { key: 'social_media_hours', label: 'Social Media', max: 10, unit: 'h' },
              { key: 'productivity_hours', label: 'Productive Work', max: 10, unit: 'h' },
            ].map(({ key, label, max }) => (
              <div key={key}>
                <label className="label">{label}: <span className="text-sage-400 font-semibold">{form[key]}h</span></label>
                <input type="range" min="0" max={max} step="0.5" value={form[key]} onChange={e => set(key, +e.target.value)} className="w-full" />
                <div className="flex justify-between text-xs text-slate-500 mt-1"><span>0h</span><span>{max/2}h</span><span>{max}h</span></div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 2: Activity */}
        {step === 2 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">👣 Physical Activity</h2>
              <p className="text-slate-400 text-sm">Physical activity reduces cortisol and is a key protective factor.</p>
            </div>
            <div>
              <label className="label">Steps Today: <span className="text-sage-400 font-semibold">{form.steps_count.toLocaleString()}</span></label>
              <input type="range" min="0" max="20000" step="500" value={form.steps_count} onChange={e => set('steps_count', +e.target.value)} className="w-full" />
              <div className="flex justify-between text-xs text-slate-500 mt-1"><span>0</span><span>10k</span><span>20k</span></div>
            </div>
            <div>
              <label className="label">Activity Level</label>
              <div className="space-y-3">
                {ACTIVITY_LEVELS.map(({ val, label, desc, icon }) => (
                  <button key={val} onClick={() => set('activity_level', val)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${form.activity_level === val ? 'bg-sage-900/40 border-sage-600 text-slate-100' : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'}`}>
                    <span className="text-2xl">{icon}</span>
                    <div>
                      <div className="font-medium text-sm">{label}</div>
                      <div className="text-slate-400 text-xs">{desc}</div>
                    </div>
                    {form.activity_level === val && <span className="ml-auto text-sage-400">✓</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Mood */}
        {step === 3 && (
          <div className="animate-slide-up space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">😊 Mood Check-In</h2>
              <p className="text-slate-400 text-sm">How are you feeling today overall? Be honest — this is private.</p>
            </div>
            <div>
              <div className="text-center mb-6">
                <div className="text-7xl mb-3">
                  {form.mood_score >= 9 ? '🤩' : form.mood_score >= 7 ? '😊' : form.mood_score >= 5 ? '🙂' : form.mood_score >= 3 ? '😐' : '😔'}
                </div>
                <div className="font-display text-4xl font-bold text-sage-400">{form.mood_score}<span className="text-slate-500 text-2xl">/10</span></div>
              </div>
              <input type="range" min="1" max="10" step="1" value={form.mood_score} onChange={e => set('mood_score', +e.target.value)} className="w-full" />
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Very Low</span><span>Neutral</span><span>Excellent</span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                <button key={n} onClick={() => set('mood_score', n)}
                  className={`py-2 rounded-lg text-sm font-medium transition-all ${form.mood_score === n ? 'bg-sage-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Typing Test */}
        {step === 4 && (
          <div className="animate-slide-up">
            <div className="mb-6">
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">⌨️ Typing Test</h2>
              <p className="text-slate-400 text-sm">Typing patterns reveal cognitive state. Takes about 1 minute.</p>
            </div>
            <TypingTest onResult={handleTypingResult} />
            {form.typing_wpm && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="bg-slate-800/60 rounded-xl p-3 text-center">
                  <div className="font-mono text-xl font-bold text-blue-400">{Math.round(form.typing_wpm)}</div>
                  <div className="text-slate-500 text-xs">WPM</div>
                </div>
                <div className="bg-slate-800/60 rounded-xl p-3 text-center">
                  <div className="font-mono text-xl font-bold text-sage-400">{form.typing_accuracy?.toFixed(1)}%</div>
                  <div className="text-slate-500 text-xs">Accuracy</div>
                </div>
                <div className="bg-slate-800/60 rounded-xl p-3 text-center">
                  <div className="font-mono text-xl font-bold text-red-400">{form.typing_mistakes}</div>
                  <div className="text-slate-500 text-xs">Mistakes</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Review */}
        {step === 5 && (
          <div className="animate-slide-up space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100 mb-1">✅ Review & Save</h2>
              <p className="text-slate-400 text-sm">Confirm your daily behavioral log before saving.</p>
            </div>
            <div className="space-y-2">
              {[
                { label: '🌙 Sleep', value: `${form.sleep_hours}h (quality: ${form.sleep_quality}/5)` },
                { label: '📱 Screen Time', value: `${form.screen_time_hours}h total` },
                { label: '📢 Social Media', value: `${form.social_media_hours}h` },
                { label: '👣 Steps', value: `${form.steps_count?.toLocaleString()} (${form.activity_level})` },
                { label: '😊 Mood', value: `${form.mood_score}/10` },
                { label: '⌨️ Typing', value: form.typing_wpm ? `${Math.round(form.typing_wpm)} WPM, ${form.typing_accuracy?.toFixed(1)}% accuracy` : 'Skipped' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2.5 px-4 bg-slate-800/60 rounded-xl">
                  <span className="text-slate-400 text-sm">{label}</span>
                  <span className="text-slate-200 text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
            {error && <div className="bg-red-950/50 border border-red-800 text-red-300 rounded-xl px-4 py-3 text-sm">{error}</div>}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-slate-700">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="btn-secondary disabled:opacity-30"
          >← Back</button>

          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary">
              {step === 4 && !form.typing_wpm ? 'Skip Typing →' : 'Continue →'}
            </button>
          ) : (
            <button onClick={submit} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</> : '💾 Save Entry'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
