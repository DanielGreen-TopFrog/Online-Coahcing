import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, MetricCard, WellnessBar, StatusBadge, Avatar, useToast, Toast } from '../components/UI.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const weightData = [
  { d: '1/04', v: 79.2 }, { d: '5/04', v: 78.8 }, { d: '10/04', v: 78.5 },
  { d: '15/04', v: 78.1 }, { d: '20/04', v: 77.9 }, { d: '22/04', v: 78.0 },
]

export default function Athletes() {
  const { athletes, currentAthleteId, setCurrentAthleteId, athleteSessions, athleteWellness } = useApp()
  const [toast, showToast] = useToast()
  const [note, setNote] = useState('Genou droit à surveiller. Réduire charge squat si douleur persiste. Bonne progression sur SDT ce mois.')

  const a = athletes.find(x => x.id === currentAthleteId) || athletes[0]
  const sessions = athleteSessions(a.id)
  const wellness = athleteWellness(a.id)
  const latestW = wellness[wellness.length - 1]

  const done = sessions.filter(s => s.status === 'done')
  const avgVol = done.length > 0 ? Math.round(done.reduce((acc, s) => {
    const vol = s.results?.rows?.reduce((a, r) => a + (r.sets * r.reps * (r.load || 0)), 0) || 0
    return acc + vol
  }, 0) / done.length) : 0

  return (
    <div>
      <Toast message={toast} />

      {/* Athlete selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {athletes.map(at => (
          <button
            key={at.id}
            onClick={() => setCurrentAthleteId(at.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
              currentAthleteId === at.id
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Avatar initials={at.avatar} bg={at.bg} color={at.color} size={22} />
            {at.name.split(' ')[0]}
          </button>
        ))}
      </div>

      <PageHeader title={a.name} sub={`${a.sport} · Suivi depuis jan. 2025`} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <MetricCard label="Séances réalisées" value={`${done.length}/${sessions.length}`} sub="ce mois" />
        <MetricCard label="Volume moyen" value={avgVol > 0 ? `${avgVol.toLocaleString()} kg` : '—'} sub="/ séance salle" />
        <MetricCard label="RPE moyen" value="6.8" sub="30 derniers jours" />
        <MetricCard label="Compliance" value={sessions.length > 0 ? `${Math.round(done.length / sessions.length * 100)}%` : '—'} sub="séances réalisées" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="card">
          <h3 className="font-display font-semibold text-slate-800 mb-4">Progression poids (kg)</h3>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="d" tick={{ fontSize: 10 }} />
              <YAxis domain={[77, 80]} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="v" stroke="#185FA5" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-display font-semibold text-slate-800 mb-4">Wellness cette semaine</h3>
          {latestW ? (
            <>
              <WellnessBar label="Sommeil (h)" value={latestW.sleep} max={10} />
              <WellnessBar label="Qualité sommeil" value={latestW.sleepQ} />
              <WellnessBar label="Fatigue" value={latestW.fatigue} />
              <WellnessBar label="Stress" value={latestW.stress} />
              <WellnessBar label="Motivation" value={latestW.motivation} />
              {latestW.comment && (
                <div className="mt-3 bg-slate-50 rounded-xl px-3 py-2.5 text-xs text-slate-600">
                  "{latestW.comment}"
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-400">Aucun check-in wellness.</p>
          )}
        </div>
      </div>

      {/* Sessions history */}
      <div className="card mb-4">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Séances</h3>
        {sessions.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">Aucune séance planifiée.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 pr-4 font-medium">Statut</th>
                  <th className="py-2 pr-4 font-medium">Volume / Durée</th>
                  <th className="py-2 font-medium">RPE global</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => {
                  const vol = s.results?.rows?.reduce((acc, r) => acc + (r.sets * r.reps * (r.load || 0)), 0)
                  return (
                    <tr key={s.id} className="border-b border-slate-50">
                      <td className="py-2.5 pr-4 text-slate-600">{s.date.slice(5)}</td>
                      <td className="py-2.5 pr-4 font-medium text-slate-800">{s.label}</td>
                      <td className="py-2.5 pr-4"><StatusBadge status={s.status} /></td>
                      <td className="py-2.5 pr-4 text-slate-600">{vol ? `${vol.toLocaleString()} kg` : `${s.duration} min`}</td>
                      <td className="py-2.5 text-slate-600">{s.results?.rpeGlobal ? `${s.results.rpeGlobal}/10` : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Coach notes */}
      <div className="card">
        <h3 className="font-display font-semibold text-slate-800 mb-3">Notes coach (privées)</h3>
        <textarea
          className="input resize-none mb-3"
          rows={4}
          value={note}
          onChange={e => setNote(e.target.value)}
        />
        <button onClick={() => showToast('Notes sauvegardées')} className="btn-primary">
          Sauvegarder
        </button>
      </div>
    </div>
  )
}
