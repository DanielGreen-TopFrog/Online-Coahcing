import { useApp } from '../store.jsx'
import { Avatar } from './UI.jsx'

const NAV_COACH = [
  { id: 'dashboard',   icon: '▦', label: 'Dashboard' },
  { id: 'planning',    icon: '📅', label: 'Planning' },
  { id: 'athletes',    icon: '◎', label: 'Mes athlètes' },
  { id: 'create',      icon: '+', label: 'Créer séance' },
  { id: 'messages',    icon: '✉', label: 'Messages' },
]
const NAV_ATHLETE = [
  { id: 'ath-today',    icon: '▦', label: "Aujourd'hui" },
  { id: 'ath-seance',   icon: '◈', label: 'Ma séance' },
  { id: 'ath-nutrition',icon: '◉', label: 'Nutrition' },
  { id: 'ath-wellness', icon: '◑', label: 'Wellness' },
  { id: 'messages',     icon: '✉', label: 'Coach' },
]

export default function Layout({ page, setPage, children }) {
  const { role, setRole, currentAthlete, athletes, setCurrentAthleteId } = useApp()
  const nav = role === 'coach' ? NAV_COACH : NAV_ATHLETE

  const switchRole = (r) => {
    setRole(r)
    setPage(r === 'coach' ? 'dashboard' : 'ath-today')
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Topbar */}
      <header className="bg-white border-b border-slate-100 px-4 h-14 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="font-display text-lg font-bold text-slate-900">
          Athleo<span className="text-brand-600">Coach</span>
        </div>

        {/* Role switcher */}
        <div className="flex gap-1.5">
          <button
            onClick={() => switchRole('coach')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              role === 'coach'
                ? 'bg-brand-50 border-brand-300 text-brand-700'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Coach
          </button>
          <select
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              role === 'athlete'
                ? 'bg-green-50 border-green-300 text-green-700'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
            value={role === 'athlete' ? currentAthlete?.id : ''}
            onChange={(e) => {
              if (e.target.value) {
                setCurrentAthleteId(e.target.value)
                switchRole('athlete')
              }
            }}
          >
            <option value="">Athlète ▾</option>
            {athletes.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        {/* User */}
        <div className="flex items-center gap-2">
          <Avatar
            initials={role === 'coach' ? 'SC' : currentAthlete?.avatar}
            bg={role === 'coach' ? '#E6F1FB' : currentAthlete?.bg}
            color={role === 'coach' ? '#185FA5' : currentAthlete?.color}
            size={30}
          />
          <span className="text-xs text-slate-600 hidden sm:block">
            {role === 'coach' ? 'Sophie Coach' : currentAthlete?.name}
          </span>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-44 bg-white border-r border-slate-100 py-3 px-2 shrink-0 hidden sm:block">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">
            {role === 'coach' ? 'Coach' : 'Mon suivi'}
          </div>
          {nav.map(item => (
            <div
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
            >
              <span className="w-4 text-center text-sm">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden bg-white border-t border-slate-100 flex">
        {nav.slice(0, 5).map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs transition-colors ${
              page === item.id ? 'text-brand-600' : 'text-slate-400'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-[10px]">{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
