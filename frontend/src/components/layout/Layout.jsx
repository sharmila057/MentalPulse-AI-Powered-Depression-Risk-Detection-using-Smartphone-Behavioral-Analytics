import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard',       label: 'Dashboard',       icon: '◈' },
  { to: '/collect',         label: 'Log Today',       icon: '＋' },
  { to: '/prediction',      label: 'Risk Analysis',   icon: '⬡' },
  { to: '/recommendations', label: 'Recommendations', icon: '✦' },
  { to: '/profile',         label: 'Profile',         icon: '○' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-sage-500 to-sage-700 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg shadow-lg">
              M
            </div>
            <div>
              <h1 className="font-display font-semibold text-slate-100 text-sm leading-tight">MentalPulse</h1>
              <p className="text-slate-500 text-xs">Behavioral AI</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}
            >
              <span className="text-base font-mono">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
          {user?.is_admin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}
            >
              <span className="text-base font-mono">⊞</span>
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800/60 mb-2">
            <div className="w-8 h-8 bg-sage-700 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0">
              {(user?.full_name || user?.email || '?')[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-slate-200 text-sm font-medium truncate">{user?.full_name || 'User'}</p>
              <p className="text-slate-500 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full text-left nav-link text-red-400 hover:text-red-300 hover:bg-red-950/30">
            <span className="font-mono">⤫</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
