import { useState } from 'react'
import type { Model, ModelStatus, Competition } from '../types'
import { generateId } from '../hooks/useLocalStorage'
import { linkedCompetition } from '../utils/competitions'
import { Modal } from './Modal'
import { EmptyState, inputClass, Field } from './CompetitionsTab'

interface ModelsTabProps {
  models: Model[]
  competitions: Competition[]
  onSave: (model: Model) => void
  onDelete: (id: string) => void
}

const STATUSES: { value: ModelStatus; label: string }[] = [
  { value: 'experimenting', label: 'Experimenting' },
  { value: 'tuning', label: 'Tuning' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'final', label: 'Final' },
]

const statusColors: Record<ModelStatus, string> = {
  experimenting: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  tuning: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  submitted: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  final: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
}

const emptyForm = {
  name: '',
  competitionId: '',
  score: '',
  rank: '',
  status: 'experimenting' as ModelStatus,
  notes: '',
}

export function ModelsTab({ models, competitions, onSave, onDelete }: ModelsTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Model | null>(null)
  const [form, setForm] = useState(emptyForm)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (model: Model) => {
    setEditing(model)
    setForm({
      name: model.name,
      competitionId: linkedCompetition(model, competitions)?.id ?? '',
      score: model.score ?? '',
      rank: model.rank ?? '',
      status: model.status,
      notes: model.notes ?? '',
    })
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    const comp = competitions.find((c) => c.id === form.competitionId)
    onSave({
      id: editing?.id ?? generateId(),
      name: form.name.trim(),
      competitionId: form.competitionId || undefined,
      competitionName: comp?.name,
      score: form.score || undefined,
      rank: form.rank || undefined,
      status: form.status,
      notes: form.notes || undefined,
      updatedAt: now,
      createdAt: editing?.createdAt ?? now,
    })
    setModalOpen(false)
  }

  const sorted = [...models].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Models</h2>
          <p className="text-sm text-slate-400">Log experiments, scores, and rankings</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          + Add Model
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="No models logged"
          description="Track your XGBoost, neural net, or ensemble experiments here."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {sorted.map((model) => (
            <div
              key={model.id}
              className="group rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-white">{model.name}</h3>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusColors[model.status]}`}>
                      {model.status}
                    </span>
                  </div>
                  {model.competitionName && (
                    <p className="mt-1 text-xs text-slate-500">{model.competitionName}</p>
                  )}
                </div>
                <div className="flex gap-1 opacity-100 transition [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                  <button aria-label={`Edit ${model.name}`} onClick={() => openEdit(model)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button aria-label={`Delete ${model.name}`} onClick={() => onDelete(model.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="mt-3 flex gap-4">
                {model.score && (
                  <div>
                    <p className="text-xs text-slate-500">Score</p>
                    <p className="font-mono text-sm font-semibold text-cyan-400">{model.score}</p>
                  </div>
                )}
                {model.rank && (
                  <div>
                    <p className="text-xs text-slate-500">Rank</p>
                    <p className="font-mono text-sm font-semibold text-emerald-400">{model.rank}</p>
                  </div>
                )}
              </div>
              {model.notes && <p className="mt-2 text-xs text-slate-500 line-clamp-2">{model.notes}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Model' : 'Add Model'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Model Name" required>
            <input pattern={'.*\\S.*'} title="Enter a name containing at least one non-space character" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. XGBoost v3 - feature eng" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Competition">
              <select value={form.competitionId} onChange={(e) => setForm({ ...form, competitionId: e.target.value })} className={inputClass}>
                <option value="">None</option>
                {competitions.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ModelStatus })} className={inputClass}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Score">
              <input value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="0.85432" className={inputClass} />
            </Field>
            <Field label="Rank">
              <input value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })} placeholder="#142 / 5000" className={inputClass} />
            </Field>
          </div>
          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Hyperparams, features used..." className={inputClass} />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500">{editing ? 'Save Changes' : 'Add Model'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
