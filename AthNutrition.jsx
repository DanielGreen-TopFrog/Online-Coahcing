import { useApp } from '../store.jsx'
import { PageHeader, MetricCard, AlertBanner, WellnessBar, Avatar, StatusBadge } from '../components/UI.jsx'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const loadData = [
  { j: 'L', kg: 7700 }, { j: 'M', kg: 0 }, { j: 'M', kg: 4200 },
  { j: 'J', kg: 6900 }, { j: 'V', kg: 0 }, { j: 'S', kg: 3200 }, { j: 'D', kg: 0 },
]

export default function Dashboard({ setPage }) {
  const { athletes, athleteSessions, athleteWellness, setCurrentAthleteId } = useApp()

  const allSessions = athletes.flatMap(a => athleteSessions(a.id))
  const doneSessions = allSessions.filter(s => s.status === 'done').length
  const pendingSessions = allSessions.filter(s => s.status === 'pending').length

  const thomasWellness = athleteWellness('thomas')
  const latest = thomasWellness[thomasWellness.length - 1]

  return (
    <div>
      <PageHeader title="Tableau de bord" sub={`${athletes.length} athlètes actifs · Semaine du 21 au 27 avril`} />

      {latest?.fatigue >= 8 && (
        <AlertBanner type="red">
          ⚠️ <strong>Thomas Dubois</strong> — Fatigue élevée ({latest.fatigue}/10) ce matin. Vérifier la charge.
        </AlertBanner>
      )}
      <AlertBanner type="amber">
        🔔 <strong>Camille Renard</strong> — Séance du jour en attente de validation.
      </AlertBanner>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <MetricCard label="Athlètes actifs" value={athletes.length} sub="2 en compétition" />
        <MetricCard label="Séances réalisées" value={`${doneSessions}/${allSessions.length}`} sub="cette semaine" />
        <MetricCard label="En attente" value={pendingSessions} sub="à valider" accent="text-amber-600" />
        <MetricCard label="RPE moyen" value="6.8" sub="7 derniers jours" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-semibold text-slate-800">Volume salle (Thomas)</h3>
            <span className="badge badge-blue">7 jours</span>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={loadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="j" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [`${v.toLocaleString()} kg`]} />
              <Bar dataKey="kg" fill="#93c5fd" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-display font-semibold text-slate-800 mb-4">Wellness équipe (moy.)</h3>
          <WellnessBar label="Sommeil" value={7.2} />
          <WellnessBar label="Fatigue" value={5.8} />
          <WellnessBar label="Stress" value={4.5} />
          <WellnessBar label="Motivation" value={8.0} />
          <WellnessBar label="Douleurs" value={3.2} />
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display font-semibold text-slate-800">Mes athlètes</h3>
          <button onClick={() => setPage('athletes')} className="text-xs text-brand-600 font-medium">Voir tout →</button>
        </div>
        <div className="flex flex-col gap-2">
          {athletes.map(a => {
            const ses = athleteSessions(a.id)
            const pending = ses.filter(s => s.status === 'pending').length
            const w = athleteWellness(a.id)
            const lw = w[w.length - 1]
            return (
              <div
                key={a.id}
                onClick={() => { setCurrentAthleteId(a.id); setPage('athletes') }}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <Avatar initials={a.avatar} bg={a.bg} color={a.color} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-slate-800">{a.name}</div>
                  <div className="text-xs text-slate-500">{a.sport}</div>
                </div>
                <div className="flex gap-2 items-center">
                  {lw?.fatigue >= 8 && <span className="badge badge-red">Fatigue {lw.fatigue}/10</span>}
                  {pending > 0 && <span className="badge badge-amber">{pending} en attente</span>}
                  {!lw?.fatigue && pending === 0 && <span className="badge badge-green">OK</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
