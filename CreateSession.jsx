import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, useToast, Toast } from '../components/UI.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'

const FIELDS = [
  { key: 'sleep',    label: 'Sommeil',          min: 4, max: 10, step: 0.5, unit: 'h',    def: 7 },
  { key: 'sleepQ',   label: 'Qualité sommeil',   min: 1, max: 10, step: 1,   unit: '/10', def: 7 },
  { key: 'fatigue',  label: 'Fatigue',           min: 1, max: 10, step: 1,   unit: '/10', def: 5 },
  { key: 'stress',   label: 'Stress',            min: 1, max: 10, step: 1,   unit: '/10', def: 4 },
  { key: 'motivation',label:'Motivation',        min: 1, max: 10, step: 1,   unit: '/10', def: 8 },
  { key: 'pain',     label: 'Douleurs',          min: 1, max: 10, step: 1,   unit: '/10', def: 2 },
]

const getColor = (key, val) => {
  if (['fatigue', 'stress', 'pain'].includes(key)) {
    return val >= 7 ? '#ef4444' : val >= 5 ? '#f59e0b' : '#22c55e'
  }
  return val >= 7 ? '#22c55e' : val >= 4 ? '#f59e0b' : '#ef4444'
}

const chartData = [
  { d: 'S1-L', fatigue: 6, motivation: 8, stress: 4 },
  { d: 'S1-J', fatigue: 7, motivation: 7, stress: 5 },
  { d: 'S2-L', fatigue: 5, motivation: 8, stress: 3 },
  { d: 'S2-J', fatigue: 8, motivation: 6, stress: 6 },
  { d: 'S3-L', fatigue: 6, motivation: 8, stress: 4 },
  { d: 'S3-J', fatigue: 7, motivation: 7, stress: 5 },
  { d: 'S4-L', fatigue: 8, motivation: 7, stress: 5 },
]

export default function AthWellness() {
  const { currentAthleteId, addWellness, athleteWellness } = useApp()
  const [toast, showToast] = useToast()
  const [vals, setVals] = useState(Object.fromEntries(FIELDS.map(f => [f.key, f.def])))
  const [comment, setComment] = useState('')

  const setVal = (k, v) => setVals(prev => ({ ...prev, [k]: v }))

  const submit = () => {
    addWellness({
      athleteId: currentAthleteId,
      date: new Date().toISOString().slice(0, 10),
      ...vals, comment,
    })
    showToast('✅ Check-in envoyé à ton coach !')
  }

  const history = athleteWellness(currentAthleteId)

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Check-in wellness" sub="Comment tu te sens aujourd'hui ?" />

      <div className="card mb-6">
        <h3 className="font-display font-semibold text-slate-800 mb-5">Tes indicateurs du jour</h3>
        {FIELDS.map(f => {
          const v = vals[f.key]
          const color = getColor(f.key, v)
          return (
            <div key={f.key} className="mb-5">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-slate-700">{f.label}</label>
                <span className="text-lg font-bold" style={{ color }}>{v}{f.unit}</span>
              </div>
              <input
                type="range" min={f.min} max={f.max} step={f.step}
                value={v}
                onChange={e => setVal(f.key, parseFloat(e.target.value))}
                className="w-full"
                style={{ accentColor: color }}
              />
              <div className="flex justify-between text-xs text-slate-300 mt-0.5">
                <span>{f.min === 1 ? 'Très bas' : `${f.min}h`}</span>
                <span>{f.max === 10 ? 'Très élevé' : `${f.max}h`}</span>
              </div>
            </div>
          )
        })}
        <div className="mt-2">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Commentaire libre (douleurs localisées, état mental...)</label>
          <textarea
            className="input resize-none"
            rows={2}
            placeholder="Ex: Tension au mollet gauche, un peu fatigué mais motivé..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </div>
        <button onClick={submit} className="btn-primary w-full py-3 mt-4">
          Envoyer à mon coach →
        </button>
      </div>

      {/* Chart */}
      <div className="card">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Mon wellness — 4 dernières semaines</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="d" tick={{ fontSize: 10 }} />
            <YAxis domain={[1, 10]} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="fatigue" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Fatigue" />
            <Line type="monotone" dataKey="motivation" stroke="#185FA5" strokeWidth={2} dot={{ r: 3 }} name="Motivation" />
            <Line type="monotone" dataKey="stress" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Stress" />
          </LineChart>
        </ResponsiveContainer>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-500 mb-3">Historique récent</div>
            {history.slice(-5).reverse().map(w => (
              <div key={w.id} className="flex items-center gap-3 py-2 border-b border-slate-50 text-xs">
                <span className="text-slate-400 w-20 shrink-0">{w.date}</span>
                <span className="text-slate-600">Fatigue {w.fatigue}/10</span>
                <span className="text-slate-600">Motiv. {w.motivation}/10</span>
                <span className="text-slate-600">Stress {w.stress}/10</span>
                {w.comment && <span className="text-slate-400 truncate">"{w.comment}"</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
