import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, useToast, Toast, MetricCard } from '../components/UI.jsx'
import { FOODS } from '../data/foods.js'

const MEALS = ['Petit-déjeuner', 'Collation matin', 'Déjeuner', 'Collation après-midi', 'Dîner', 'Post-entraînement']
const TARGETS = { k: 3000, p: 180, g: 350, l: 90 }

export default function AthNutrition() {
  const { currentAthleteId, athleteNutrition, addNutrition } = useApp()
  const [toast, showToast] = useToast()
  const [search, setSearch] = useState('')
  const [selFood, setSelFood] = useState(null)
  const [qty, setQty] = useState(100)
  const [meal, setMeal] = useState('Déjeuner')
  const [showDrop, setShowDrop] = useState(false)

  const log = athleteNutrition(currentAthleteId)
  const filtered = search.length > 1
    ? FOODS.filter(f => f.n.toLowerCase().includes(search.toLowerCase())).slice(0, 8)
    : []

  const totals = log.reduce((acc, e) => ({
    k: acc.k + e.k, p: acc.p + e.p, g: acc.g + e.g, l: acc.l + e.l,
  }), { k: 0, p: 0, g: 0, l: 0 })

  const preview = selFood && qty
    ? { k: Math.round(selFood.k * qty / 100), p: +(selFood.p * qty / 100).toFixed(1), g: +(selFood.g * qty / 100).toFixed(1), l: +(selFood.l * qty / 100).toFixed(1) }
    : null

  const addFood = () => {
    if (!selFood || !qty) { showToast('Choisir un aliment et une quantité'); return }
    addNutrition({ athleteId: currentAthleteId, meal, name: selFood.n, qty, ...preview })
    showToast(`✅ ${selFood.n} ajouté !`)
    setSelFood(null); setSearch(''); setQty(100)
  }

  const pct = (val, target) => Math.min(100, Math.round(val / target * 100))

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Journal nutrition" sub="Mardi 22 avril · Objectifs : 3 000 kcal / 180g prot" />

      {/* Totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Kcal', val: Math.round(totals.k), target: TARGETS.k, unit: '' },
          { label: 'Protéines', val: totals.p.toFixed(1), target: TARGETS.p, unit: 'g' },
          { label: 'Glucides', val: totals.g.toFixed(1), target: TARGETS.g, unit: 'g' },
          { label: 'Lipides', val: totals.l.toFixed(1), target: TARGETS.l, unit: 'g' },
        ].map(({ label, val, target, unit }) => (
          <div key={label} className="card">
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-2xl font-semibold text-slate-800">{val}{unit}</div>
            <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct(val, target)}%` }} />
            </div>
            <div className="text-xs text-slate-400 mt-1">{pct(val, target)}% de l'objectif</div>
          </div>
        ))}
      </div>

      {/* Add food */}
      <div className="card mb-4">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Ajouter un aliment</h3>

        {/* Search */}
        <div className="relative mb-3">
          <input
            className="input pr-4"
            placeholder="🔍 Rechercher un aliment (ex: poulet, riz, banane...)"
            value={search}
            onChange={e => { setSearch(e.target.value); setShowDrop(true) }}
            onFocus={() => setShowDrop(true)}
            onBlur={() => setTimeout(() => setShowDrop(false), 150)}
          />
          {showDrop && filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-lg z-20 mt-1 overflow-hidden">
              {filtered.map(f => (
                <div
                  key={f.n}
                  onMouseDown={() => { setSelFood(f); setSearch(f.n); setShowDrop(false) }}
                  className="px-4 py-2.5 text-sm cursor-pointer hover:bg-brand-50 flex justify-between border-b border-slate-50 last:border-0"
                >
                  <span className="text-slate-800">{f.n}</span>
                  <span className="text-slate-400 text-xs">{f.k} kcal/100g · {f.p}g prot</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Aliment sélectionné</label>
            <div className={`input text-sm ${selFood ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
              {selFood?.n || '— choisir dans la liste —'}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Quantité (g)</label>
            <input type="number" className="input text-sm" value={qty} onChange={e => setQty(Number(e.target.value))} min="1" />
          </div>
        </div>

        {/* Preview */}
        {preview && selFood && (
          <div className="bg-green-50 rounded-xl px-4 py-3 mb-3 text-sm text-green-800">
            Pour <strong>{qty}g</strong> de <strong>{selFood.n}</strong> :&nbsp;
            <strong>{preview.k} kcal</strong> · {preview.p}g prot · {preview.g}g gluc · {preview.l}g lip
          </div>
        )}

        <div className="mb-3">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Repas</label>
          <select className="input text-sm" value={meal} onChange={e => setMeal(e.target.value)}>
            {MEALS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        <button onClick={addFood} className="btn-primary w-full py-3">Ajouter au journal</button>
      </div>

      {/* Log */}
      <div className="card">
        <h3 className="font-display font-semibold text-slate-800 mb-4">Journal du jour</h3>
        {log.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-6">Aucun aliment ajouté pour l'instant.</div>
        ) : (
          <div className="flex flex-col gap-0">
            {MEALS.map(m => {
              const items = log.filter(e => e.meal === m)
              if (!items.length) return null
              return (
                <div key={m} className="mb-3">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{m}</div>
                  {items.map(e => (
                    <div key={e.id} className="flex justify-between items-center py-2 border-b border-slate-50 text-sm">
                      <div>
                        <span className="font-medium text-slate-800">{e.name}</span>
                        <span className="text-slate-400 ml-2">({e.qty}g)</span>
                      </div>
                      <div className="text-slate-500 text-xs">
                        {e.k} kcal · {e.p}g P · {e.g}g G · {e.l}g L
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
            <div className="flex justify-between pt-2 font-semibold text-sm text-slate-800 border-t border-slate-200">
              <span>Total</span>
              <span>{Math.round(totals.k)} kcal · {totals.p.toFixed(1)}g P · {totals.g.toFixed(1)}g G · {totals.l.toFixed(1)}g L</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
