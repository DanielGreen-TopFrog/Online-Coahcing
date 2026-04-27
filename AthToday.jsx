import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, useToast, Toast } from '../components/UI.jsx'

const EXERCISE_OPTIONS = [
  'Squat barre','Soulevé de terre','Développé couché','Tractions',
  'Développé militaire','Fentes','Hip thrust','Curl biceps',
  'Extension triceps','Rowing barre','Tirage poulie haute',
  'Presse à cuisses','Leg curl','Leg extension','Mollets debout',
  'Gainage','Abdominaux','Course endurance','Fractionné 100m',
  'Vélo','Natation','Autre',
]
const GROUPS = ['Quadriceps','Ischio-jambiers','Pectoraux','Dos','Épaules','Bras','Fessiers','Abdominaux','Cardio','Full body']
const TYPES = [
  { value: 'force',     label: '💪 Salle — Force' },
  { value: 'hyper',     label: '💪 Salle — Hypertrophie' },
  { value: 'cardio',    label: '🏃 Piste — Fractionné' },
  { value: 'endurance', label: '🚴 Piste — Endurance' },
  { value: 'repos',     label: '😴 Repos / Récupération' },
]

const newEx = () => ({ name: 'Squat barre', group: 'Quadriceps', sets: 4, reps: 8, load: '', rpe: 7, instruction: '' })

export default function CreateSession({ setPage }) {
  const { athletes, addSession } = useApp()
  const [toast, showToast] = useToast()
  const [form, setForm] = useState({
    athleteId: 'thomas', date: '2025-04-24',
    type: 'force', duration: 65, instructions: '',
  })
  const [exercises, setExercises] = useState([newEx()])

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setEx = (i, k, v) => setExercises(ex => ex.map((e, idx) => idx === i ? { ...e, [k]: v } : e))
  const addEx = () => setExercises(ex => [...ex, newEx()])
  const removeEx = (i) => setExercises(ex => ex.filter((_, idx) => idx !== i))

  const publish = () => {
    const session = {
      athleteId: form.athleteId,
      date: form.date,
      type: form.type,
      label: TYPES.find(t => t.value === form.type)?.label.replace(/^[^\s]+ /, '') || form.type,
      duration: Number(form.duration),
      status: 'planned',
      instructions: form.instructions,
      exercises: exercises.map(e => ({
        name: e.name, group: e.group,
        sets: Number(e.sets), reps: Number(e.reps),
        load: e.load ? Number(e.load) : null,
        rpe: Number(e.rpe), instruction: e.instruction,
      })),
      results: null,
    }
    addSession(session)
    showToast('✅ Séance publiée — l\'athlète est notifié !')
    setTimeout(() => setPage('planning'), 1500)
  }

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Créer une séance" sub="Prescrire une séance à un athlète" />

      <div className="card mb-4">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Informations</h3>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Athlète</label>
            <select className="input" value={form.athleteId} onChange={e => setF('athleteId', e.target.value)}>
              {athletes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Date</label>
            <input type="date" className="input" value={form.date} onChange={e => setF('date', e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Type de séance</label>
            <select className="input" value={form.type} onChange={e => setF('type', e.target.value)}>
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Durée estimée (min)</label>
            <input type="number" className="input" value={form.duration} onChange={e => setF('duration', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Consignes générales coach</label>
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="Ex: Focus sur la qualité d'exécution. Pas de PR aujourd'hui — technique en priorité."
            value={form.instructions}
            onChange={e => setF('instructions', e.target.value)}
          />
        </div>
      </div>

      {/* Exercises */}
      {form.type !== 'repos' && (
        <div className="card mb-4">
          <h3 className="font-display font-semibold text-slate-800 mb-4">Exercices prescrits</h3>
          <div className="flex flex-col gap-4">
            {exercises.map((ex, i) => (
              <div key={i} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold text-brand-600">Exercice {i + 1}</span>
                  {exercises.length > 1 && (
                    <button onClick={() => removeEx(i)} className="text-xs text-red-400 hover:text-red-600">Supprimer</button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Exercice</label>
                    <select className="input text-sm" value={ex.name} onChange={e => setEx(i, 'name', e.target.value)}>
                      {EXERCISE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Groupe musculaire</label>
                    <select className="input text-sm" value={ex.group} onChange={e => setEx(i, 'group', e.target.value)}>
                      {GROUPS.map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[
                    { label: 'Séries', key: 'sets' },
                    { label: 'Reps cibles', key: 'reps' },
                    { label: 'Charge (kg)', key: 'load', placeholder: '—' },
                    { label: 'RPE cible', key: 'rpe' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
                      <input
                        type="number" className="input text-sm text-center"
                        value={ex[key]} placeholder={placeholder}
                        onChange={e => setEx(i, key, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Consigne spécifique</label>
                  <input
                    className="input text-sm"
                    placeholder="Ex: Descente contrôlée 3 sec, tempo 3-1-1"
                    value={ex.instruction}
                    onChange={e => setEx(i, 'instruction', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
          <button onClick={addEx} className="mt-3 w-full py-2.5 border-2 border-dashed border-slate-200 rounded-xl text-sm text-slate-500 hover:border-brand-300 hover:text-brand-600 transition-colors">
            + Ajouter un exercice
          </button>
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={publish} className="btn-primary flex-1 py-3 text-base">
          Publier la séance →
        </button>
        <button onClick={() => showToast('Brouillon sauvegardé')} className="btn-secondary px-6">
          Brouillon
        </button>
      </div>
    </div>
  )
}
