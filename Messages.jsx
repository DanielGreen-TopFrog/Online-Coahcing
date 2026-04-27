import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, useToast, Toast, EmptyState } from '../components/UI.jsx'

export default function AthSeance({ setPage }) {
  const { currentAthleteId, athleteSessions, updateSession } = useApp()
  const sessions = athleteSessions(currentAthleteId)
  const [toast, showToast] = useToast()

  const pendingSession = sessions.find(s => s.status === 'pending')
    || sessions.find(s => s.status === 'planned')

  const [rows, setRows] = useState(
    pendingSession?.exercises.map(() => ({ sets: '', reps: '', load: '', rpe: '', time: '' })) || []
  )
  const [comment, setComment] = useState('')
  const [rpeGlobal, setRpeGlobal] = useState(7)

  const setRow = (i, k, v) => setRows(rs => rs.map((r, idx) => idx === i ? { ...r, [k]: v } : r))

  const isCardio = pendingSession?.type === 'cardio' || pendingSession?.type === 'endurance'

  const submit = () => {
    if (!pendingSession) return
    updateSession(pendingSession.id, {
      status: 'done',
      results: {
        comment,
        rpeGlobal,
        rows: rows.map(r => ({
          sets: Number(r.sets) || pendingSession.exercises[0]?.sets,
          reps: Number(r.reps) || pendingSession.exercises[0]?.reps,
          load: Number(r.load) || null,
          rpe: Number(r.rpe) || rpeGlobal,
          time: r.time || null,
        })),
      },
    })
    showToast('✅ Séance envoyée à Sophie — bien joué !')
    setTimeout(() => setPage('ath-today'), 1800)
  }

  if (!pendingSession) {
    return (
      <div>
        <PageHeader title="Ma séance" sub="Aucune séance en attente" />
        <div className="card">
          <EmptyState icon="🎉" text="Aucune séance à faire aujourd'hui. Profites-en pour récupérer !" />
        </div>
      </div>
    )
  }

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Ma séance du jour" sub={`${pendingSession.date} · Prescrite par Sophie Coach`} />

      {/* Coach instructions */}
      <div className="mb-4 bg-brand-50 border-l-4 border-brand-500 rounded-r-xl px-4 py-3">
        <div className="text-xs font-bold text-brand-500 uppercase tracking-wide mb-1">Consigne de Sophie</div>
        <div className="text-sm text-brand-900 leading-relaxed">{pendingSession.instructions}</div>
      </div>

      <div className="card mb-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display font-bold text-slate-800">{pendingSession.label}</h3>
          <span className="text-sm text-slate-500">{pendingSession.duration} min estimé</span>
        </div>

        {/* Exercise rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="py-2 pr-3 font-medium">Exercice</th>
                <th className="py-2 pr-3 font-medium text-brand-400">Prescrit</th>
                {isCardio
                  ? <th className="py-2 pr-3 font-medium">Temps réalisé</th>
                  : <>
                      <th className="py-2 pr-3 font-medium">Séries réalisées</th>
                      <th className="py-2 pr-3 font-medium">Reps</th>
                      <th className="py-2 pr-3 font-medium">Charge (kg)</th>
                    </>
                }
                <th className="py-2 font-medium">RPE</th>
              </tr>
            </thead>
            <tbody>
              {pendingSession.exercises.map((ex, i) => (
                <tr key={i} className="border-b border-slate-50">
                  <td className="py-3 pr-3 font-medium text-slate-800">
                    {ex.name}
                    {ex.group && <div className="text-xs text-slate-400 font-normal">{ex.group}</div>}
                    {ex.instruction && <div className="text-xs text-brand-500 font-normal mt-0.5">💬 {ex.instruction}</div>}
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-400">
                    {ex.sets}×{ex.reps}{ex.load ? ` @ ${ex.load}kg` : ''}
                    {ex.instruction && !isCardio ? '' : ''}
                  </td>
                  {isCardio ? (
                    <td className="py-3 pr-3">
                      <input
                        className="w-24 px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:border-brand-400"
                        placeholder="12.4s"
                        value={rows[i]?.time || ''}
                        onChange={e => setRow(i, 'time', e.target.value)}
                      />
                    </td>
                  ) : (
                    <>
                      <td className="py-3 pr-3">
                        <input type="number" className="w-14 px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:border-brand-400" placeholder={ex.sets} value={rows[i]?.sets || ''} onChange={e => setRow(i, 'sets', e.target.value)} />
                      </td>
                      <td className="py-3 pr-3">
                        <input type="number" className="w-14 px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:border-brand-400" placeholder={ex.reps} value={rows[i]?.reps || ''} onChange={e => setRow(i, 'reps', e.target.value)} />
                      </td>
                      <td className="py-3 pr-3">
                        <input type="number" className="w-20 px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:border-brand-400" placeholder={ex.load || '—'} value={rows[i]?.load || ''} onChange={e => setRow(i, 'load', e.target.value)} />
                      </td>
                    </>
                  )}
                  <td className="py-3">
                    <input type="number" min="1" max="10" className="w-14 px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:border-brand-400" placeholder="7" value={rows[i]?.rpe || ''} onChange={e => setRow(i, 'rpe', e.target.value)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global feedback */}
      <div className="card mb-4">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Mon ressenti global</h3>
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm text-slate-600 w-32 shrink-0">RPE global séance</label>
          <input
            type="range" min="1" max="10" step="1"
            value={rpeGlobal}
            onChange={e => setRpeGlobal(Number(e.target.value))}
            className="flex-1"
          />
          <span className="text-2xl font-bold text-slate-800 w-10 text-center">{rpeGlobal}</span>
          <span className="text-xs text-slate-400">/10</span>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Commentaire pour le coach</label>
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="Ex: Bonnes sensations sur les 6 premiers. Léger inconfort genou au squat. Pas de problème sur le SDT."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </div>
      </div>

      <button onClick={submit} className="btn-primary w-full py-3.5 text-base">
        Envoyer la séance à Sophie →
      </button>
    </div>
  )
}
