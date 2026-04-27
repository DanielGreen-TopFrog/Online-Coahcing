import { useState } from 'react'

export function Avatar({ initials, bg = '#E6F1FB', color = '#185FA5', size = 32 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg, color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: 600, flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}

export function Badge({ children, variant = 'blue' }) {
  const styles = {
    blue:  'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    red:   'bg-red-50 text-red-700',
    slate: 'bg-slate-100 text-slate-600',
  }
  return <span className={`badge ${styles[variant]}`}>{children}</span>
}

export function StatusBadge({ status }) {
  const map = {
    done:    { label: 'Réalisé',   variant: 'green' },
    pending: { label: 'En attente', variant: 'amber' },
    planned: { label: 'Planifié',  variant: 'blue' },
    rest:    { label: 'Repos',     variant: 'slate' },
  }
  const { label, variant } = map[status] || map.planned
  return <Badge variant={variant}>{label}</Badge>
}

export function MetricCard({ label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${accent || 'text-slate-800'}`}>{value}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  )
}

export function WellnessBar({ label, value, max = 10 }) {
  const pct = (value / max) * 100
  const color = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex items-center gap-3 mb-3">
      <div className="text-xs text-slate-500 w-20 shrink-0">{label}</div>
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="text-xs font-semibold text-slate-700 w-8 text-right">{value}</div>
    </div>
  )
}

export function SectionTitle({ children }) {
  return (
    <h2 className="font-display text-base font-semibold text-slate-800 mb-4">{children}</h2>
  )
}

export function Toast({ message }) {
  return message ? (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm font-medium px-5 py-3 rounded-2xl shadow-lg z-50 animate-pulse">
      {message}
    </div>
  ) : null
}

export function useToast() {
  const [msg, setMsg] = useState(null)
  const show = (m, ms = 2200) => {
    setMsg(m)
    setTimeout(() => setMsg(null), ms)
  }
  return [msg, show]
}

export function Divider() {
  return <div className="border-t border-slate-100 my-4" />
}

export function EmptyState({ icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
      <span className="text-3xl">{icon}</span>
      <span className="text-sm">{text}</span>
    </div>
  )
}

export function PageHeader({ title, sub }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-xl font-bold text-slate-900">{title}</h1>
      {sub && <p className="text-sm text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

export function AlertBanner({ type = 'amber', children }) {
  const styles = {
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    red:   'bg-red-50 border-red-200 text-red-800',
    blue:  'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
  }
  return (
    <div className={`border rounded-xl px-4 py-3 text-sm mb-4 ${styles[type]}`}>
      {children}
    </div>
  )
}
