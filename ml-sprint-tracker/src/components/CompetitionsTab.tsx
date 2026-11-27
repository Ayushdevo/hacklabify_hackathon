import { useState } from 'react'
import type { Competition, CompetitionStatus } from '../types'
import { generateId } from '../hooks/useLocalStorage'
import { Modal } from './Modal'
import { webLink } from '../utils/links'
import { daysUntil, formatDate, urgencyClass, urgencyLabel } from '../utils/dates'

interface CompetitionsTabProps {
  competitions: Competition[]
  onSave: (comp: Competition) => void
  onDelete: (id: string) => void
}

const PLATFORMS = ['Kaggle', 'DrivenData', 'Zindi', 'AIcrowd', 'Other']
const STATUSES: { value: CompetitionStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'archived', label: 'Archived' },
]

const statusColors: Record<CompetitionStatus, string> = {
  active: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  submitted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  archived: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
}

const emptyForm = {
  name: '',
  platform: 'Kaggle',
  deadline: '',
  status: 'active' as CompetitionStatus,
  url: '',
  notes: '',
}

export function CompetitionsTab({ competitions, onSave, onDelete }: CompetitionsTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Competition | null>(null)
  const [form, setForm] = useState(emptyForm)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (comp: Competition) => {
    setEditing(comp)
    setForm({
      name: comp.name,
      platform: comp.platform,
      deadline: comp.deadline,
      status: comp.status,
      url: comp.url ?? '',
      notes: comp.notes ?? '',
    })
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    onSave({
      id: editing?.id ?? generateId(),
      ...form,
      name: form.name.trim(),
      createdAt: editing?.createdAt ?? now,
    })
    setModalOpen(false)
  }

  const sorted = [...competitions].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  )

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Competitions</h2>
          <p className="text-sm text-slate-400">Track deadlines across platforms</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
        >
          + Add Competition
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="No competitions yet"
          description="Add your first Kaggle or DrivenData competition to start tracking deadlines."
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((comp) => {
            const link = webLink(comp.url)
            const days = daysUntil(comp.deadline)
            return (
              <div
                key={comp.id}
                className="group flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-white truncate">{comp.name}</h3>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusColors[comp.status]}`}>
                      {comp.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-sm text-slate-400">
                    <span className="font-mono text-xs text-slate-500">{comp.platform}</span>
                    <span>·</span>
                    <span>{formatDate(comp.deadline)}</span>
                    {comp.status === 'active' && (
                      <>
                        <span>·</span>
                        <span className={`font-medium ${urgencyClass(days)}`}>{urgencyLabel(days)}</span>
                      </>
                    )}
                  </div>
                  {comp.notes && <p className="mt-1.5 text-xs text-slate-500 truncate">{comp.notes}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-100 transition [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-cyan-400"
                      aria-label={`Open ${comp.name} link`}
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                  <button aria-label={`Edit ${comp.name}`} onClick={() => openEdit(comp)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button aria-label={`Delete ${comp.name}`} onClick={() => onDelete(comp.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Competition' : 'Add Competition'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Competition Name" required>
            <input
              pattern={'.*\\S.*'} title="Enter a name containing at least one non-space character" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              placeholder="e.g. Titanic - Machine Learning from Disaster"
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Platform">
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className={inputClass}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CompetitionStatus })} className={inputClass}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Deadline" required>
            <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required className={inputClass} />
          </Field>
          <Field label="URL">
            <input type="url" pattern="[Hh][Tt][Tt][Pp][Ss]?://.+" title="Enter an http or https URL" value={form.url} onChange={(e) => {
              const value = e.target.value
              e.target.setCustomValidity(value && !webLink(value) ? 'Enter an http or https URL.' : '')
              setForm({ ...form, url: value })
            }} placeholder="https://kaggle.com/..." className={inputClass} />
          </Field>
          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Strategy notes, team info..." className={inputClass} />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500">{editing ? 'Save Changes' : 'Add Competition'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/30 py-16 text-center">
      <div className="mb-4 rounded-full bg-slate-800 p-4">
        <svg className="h-8 w-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-slate-300">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
    </div>
  )
}

export function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-300">
        {label}{required && <span className="text-rose-400"> *</span>}
      </span>
      {children}
    </label>
  )
}

export const inputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50'
