import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, StatusBadge, Badge, useToast, Toast } from '../components/UI.jsx'
import { Avatar } from '../components/UI.jsx'

const DAYS = ['Lun 21', 'Mar 22', 'Mer 23', 'Jeu 24', 'Ven 25', 'Sam 26', 'Dim 27']
const DATES = ['2025-04-21','2025-04-22','2025-04-23','2025-04-24','2025-04-25','2025-04-26','2025-04-27']

const TYPE_COLOR = {
  force:     { bg: '#EFF6FF', border: '#93C5FD', text: '#1D4ED8', label: '💪' },
  cardio:    { bg: '#ECFDF5', border: '#6EE7B7', text: '#065F46', label: '🏃' },
  endurance: { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E', label: '🚴' },
  hyper:     { bg: '#F5F3FF', border: '#C4B5FD', text: '#5B21B6', label: '💪' },
  repos:     { bg: '#F8FAFC', border: '#E2E8F0', text: '#94A3B8', label: '😴' },
}

export default function Planning({ setPage }) {
  const { athletes, sessions, athleteSessions, setCurrentAthleteId } = useApp()
  const [selectedAthlete, setSelectedAthlete] = useState('thomas')
  const [selectedSession, setSelectedSession] = useState(null)
  const [toast, showToast] = useToast()

  const ses = athleteSessions(selectedAthlete)

  const getSession = (date) => ses.find(s => s.date === date)

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Planning hebdomadaire" sub="Semaine du 21 au 27 avril 2025" />

      {/* Athlete selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {athletes.map(a => (
          <button
            key={a.id}
            onClick={() => setSelectedAthlete(a.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
              selectedAthlete === a.id
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Avatar initials={a.avatar} bg={a.bg} color={a.color} size={22} />
            {a.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Week grid */}
      <div className="card mb-6 overflow-x-auto">
        <div className="grid grid-cols-7 gap-2 min-w-[560px]">
          {DAYS.map((day, i) => {
            const s = getSession(DATES[i])
            const isToday = i === 1
            const col = s ? TYPE_COLOR[s.type] || TYPE_COLOR.force : null

            return (
              <div key={day} className="flex flex-col gap-1">
                <div className={`text-center text-xs font-semibold pb-2 border-b ${isToday ? 'text-brand-600 border-brand-300' : 'text-slate-400 border-slate-100'}`}>
                  {day}
                </div>
                <div
                  onClick={() => s && setSelectedSession(s)}
                  className={`min-h-[72px] rounded-xl border p-2 text-xs transition-all ${
                    s
                      ? 'cursor-pointer hover:shadow-md'
                      : 'border-dashed border-slate-200 bg-slate-50 cursor-default'
                  }`}
                  style={s && col ? { background: col.bg, borderColor: col.border } : {}}
                >
                  {s ? (
                    <>
                      <div className="font-semibold" style={{ color: col?.text }}>{col?.label} {s.label}</div>
                      <div className="text-slate-500 mt-1">{s.duration} min</div>
                      <div className="mt-2"><StatusBadge status={s.status} /></div>
                    </>
                  ) : (
                    <div className="text-slate-300 text-center pt-3">Repos</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Session detail */}
      {selectedSession && (
        <div className="card border-brand-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-slate-800">{selectedSession.label}</h3>
              <p className="text-sm text-slate-500">{selectedSession.date} · {selectedSession.duration} min</p>
            </div>
            <div className="flex gap-2 items-center">
              <StatusBadge status={selectedSession.status} />
              <button onClick={() => setSelectedSession(null)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button>
            </div>
          </div>

          {/* Coach instructions */}
          <div className="bg-brand-50 border-l-4 border-brand-500 rounded-r-xl px-4 py-3 mb-4">
            <div className="text-xs font-semibold text-brand-500 mb-1">CONSIGNE COACH</div>
            <div className="text-sm text-brand-800">{selectedSession.instructions}</div>
          </div>

          {/* Exercises prescribed */}
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-4 font-medium">Exercice</th>
                  <th className="py-2 pr-4 font-medium">Prescrit</th>
                  {selectedSession.results && <th className="py-2 pr-4 font-medium">Réalisé</th>}
                  {selectedSession.results && <th className="py-2 pr-4 font-medium">RPE</th>}
                  {selectedSession.results && <th className="py-2 font-medium">Écart</th>}
                </tr>
              </thead>
              <tbody>
                {selectedSession.exercises.map((ex, i) => {
                  const res = selectedSession.results?.rows?.[i]
                  const diff = res && ex.load ? res.load - ex.load : null
                  return (
                    <tr key={i} className="border-b border-slate-50">
                      <td className="py-2.5 pr-4 font-medium text-slate-800">{ex.name}</td>
                      <td className="py-2.5 pr-4 text-slate-500 text-xs">
                        {ex.sets}×{ex.reps}{ex.load ? ` @ ${ex.load}kg` : ''}{ex.instruction ? ` · ${ex.instruction}` : ''}
                      </td>
                      {res && <td className="py-2.5 pr-4">{res.sets}×{res.reps}{res.load ? ` @ ${res.load}kg` : ''}</td>}
                      {res && <td className="py-2.5 pr-4 text-xs font-medium" style={{ color: res.rpe >= 8 ? '#dc2626' : res.rpe >= 6 ? '#d97706' : '#16a34a' }}>{res.rpe}/10</td>}
                      {res && diff !== null && (
                        <td className="py-2.5">
                          <span className={`badge ${diff > 0 ? 'badge-green' : diff < 0 ? 'badge-red' : 'badge-slate'}`}>
                            {diff > 0 ? '+' : ''}{diff} kg
                          </span>
                        </td>
                      )}
                      {selectedSession.results && !res && <td colSpan={3} />}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Athlete comment */}
          {selectedSession.results?.comment && (
            <div className="bg-slate-50 rounded-xl px-4 py-3 mb-4">
              <div className="text-xs font-semibold text-slate-500 mb-1">RESSENTI ATHLÈTE</div>
              <div className="text-sm text-slate-700">"{selectedSession.results.comment}"</div>
            </div>
          )}

          {/* Coach reply */}
          {selectedSession.status === 'done' && (
            <div className="flex gap-2">
              <input className="input flex-1 text-sm" placeholder="Répondre à l'athlète..." />
              <button onClick={() => showToast('Message envoyé !')} className="btn-primary">Envoyer</button>
            </div>
          )}
        </div>
      )}

      {/* Séances list */}
      <div className="card">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Toutes les séances de la semaine</h3>
        <div className="flex flex-col gap-2">
          {ses.length === 0 && <div className="text-sm text-slate-400 py-4 text-center">Aucune séance planifiée</div>}
          {ses.map(s => (
            <div
              key={s.id}
              onClick={() => setSelectedSession(s)}
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
            >
              <div className="text-xs text-slate-400 w-16 shrink-0">{s.date.slice(5)}</div>
              <div className="flex-1">
                <div className="text-sm font-medium text-slate-800">{s.label}</div>
                <div className="text-xs text-slate-500">{s.duration} min · {s.exercises.length} exercice(s)</div>
              </div>
              <StatusBadge status={s.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
