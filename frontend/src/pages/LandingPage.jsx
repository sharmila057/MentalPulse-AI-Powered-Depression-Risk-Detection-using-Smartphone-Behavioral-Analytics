import { Link } from 'react-router-dom'

const features = [
  { icon: '🧠', title: 'AI Risk Detection', desc: 'Random Forest + LSTM models analyze behavioral patterns for early depression signals.' },
  { icon: '🔒', title: 'Privacy First', desc: 'No identifiable data collected. Behavioral patterns are anonymized and encrypted.' },
  { icon: '📊', title: 'Visual Insights', desc: 'Interactive dashboards showing sleep, activity, screen time and mood trends.' },
  { icon: '💬', title: 'Personalized Tips', desc: 'AI-driven recommendations tailored to your specific behavioral risk profile.' },
  { icon: '⌨️', title: 'Typing Analysis', desc: 'Cognitive state assessment via non-invasive typing speed and accuracy tests.' },
  { icon: '📱', title: 'Mobile Friendly', desc: 'Fully responsive design works seamlessly on smartphone and desktop.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800/60 backdrop-blur-sm sticky top-0 z-50 bg-slate-950/90">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-sage-500 to-sage-700 rounded-xl flex items-center justify-center font-display font-bold text-white text-lg shadow-lg">M</div>
            <span className="font-display font-semibold text-lg">MentalPulse</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sage-900/20 via-transparent to-slate-950 pointer-events-none" />
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-sage-700/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 pt-28 pb-24 text-center relative">
          <div className="inline-flex items-center gap-2 bg-sage-900/40 border border-sage-800/60 text-sage-300 text-xs font-medium px-4 py-2 rounded-full mb-8">
            <span className="w-1.5 h-1.5 bg-sage-400 rounded-full animate-pulse-slow" />
            AI-Powered Behavioral Analytics — Privacy First
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold text-slate-100 leading-tight mb-6">
            Early Depression<br />
            <span className="bg-gradient-to-r from-sage-400 to-sage-600 bg-clip-text text-transparent">Detection,</span><br />
            Before It Peaks.
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            MentalPulse analyzes your daily behavioral patterns — sleep, screen time, activity, and typing — to detect early depression risk signals using advanced AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3">
              Start Monitoring Free →
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-3">
              Already have an account
            </Link>
          </div>

          <p className="text-slate-600 text-sm mt-6">No credit card required • Privacy guaranteed • Takes 2 minutes</p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-slate-800/60 bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { val: '94%', label: 'Detection Accuracy' },
            { val: '7', label: 'Behavioral Signals' },
            { val: '3', label: 'Risk Categories' },
            { val: '100%', label: 'Anonymous Data' },
          ].map(({ val, label }) => (
            <div key={label}>
              <div className="font-display text-3xl font-bold text-sage-400 mb-1">{val}</div>
              <div className="text-slate-500 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-slate-100 mb-4">Everything You Need</h2>
          <p className="text-slate-400 text-lg">A complete behavioral health monitoring platform.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="card-hover group">
              <div className="text-3xl mb-4">{icon}</div>
              <h3 className="font-display font-semibold text-slate-100 mb-2 text-lg">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-800/60 bg-slate-900/40">
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <h2 className="font-display text-4xl font-bold text-slate-100 mb-6">
            Your mental health matters.<br />Start tracking today.
          </h2>
          <p className="text-slate-400 mb-8 text-lg">Join thousands who are proactively monitoring their mental wellness with MentalPulse.</p>
          <Link to="/register" className="btn-primary text-base px-10 py-3.5">
            Create Free Account →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 text-center py-8 text-slate-600 text-sm">
        <p>© 2024 MentalPulse • Not a medical device. For informational purposes only.</p>
        <p className="mt-1">If you're in crisis, please contact a mental health professional immediately.</p>
      </footer>
    </div>
  )
}
