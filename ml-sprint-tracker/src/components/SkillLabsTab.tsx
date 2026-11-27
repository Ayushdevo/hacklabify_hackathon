import { useState } from 'react'
import type { SkillLab, SkillLabStatus } from '../types'
import { generateId } from '../hooks/useLocalStorage'
import { Modal } from './Modal'
import { EmptyState, inputClass, Field } from './CompetitionsTab'
import { webLink } from '../utils/links'
import { daysUntil, formatDate, urgencyClass, urgencyLabel } from '../utils/dates'

interface SkillLabsTabProps {
  skillLabs: SkillLab[]
  onSave: (lab: SkillLab) => void
  onDelete: (id: string) => void
}

const PLATFORMS = ['Coursera', 'DeepLearning.AI', 'fast.ai', 'Kaggle Learn', 'Google Cloud Skills', 'Other']
const STATUSES: { value: SkillLabStatus; label: string }[] = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
]

const statusColors: Record<SkillLabStatus, string> = {
  'not-started': 'bg-slate-500/15 text-slate-400 border-slate-500/30',
  'in-progress': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
}

const emptyForm = {
  name: '',
  platform: 'Coursera',
  deadline: '',
  progress: 0,
  status: 'not-started' as SkillLabStatus,
  url: '',
  notes: '',
}

export function SkillLabsTab({ skillLabs, onSave, onDelete }: SkillLabsTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SkillLab | null>(null)
  const [form, setForm] = useState(emptyForm)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (lab: SkillLab) => {
    setEditing(lab)
    setForm({
      name: lab.name,
      platform: lab.platform,
      deadline: lab.deadline ?? '',
      progress: lab.progress,
      status: lab.status,
      url: lab.url ?? '',
      notes: lab.notes ?? '',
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
      deadline: form.deadline || undefined,
      createdAt: editing?.createdAt ?? now,
    })
    setModalOpen(false)
  }

  const sorted = [...skillLabs].sort((a, b) => b.progress - a.progress)

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Skill Labs</h2>
          <p className="text-sm text-slate-400">Certifications and learning modules</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
        >
          + Add Skill Lab
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="No skill labs tracked"
          description="Add courses, certifications, or Kaggle Learn modules you're working through."
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((lab) => {
            const link = webLink(lab.url)
            const days = lab.deadline ? daysUntil(lab.deadline) : null
            return (
              <div
                key={lab.id}
                className="group rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium text-white">{lab.name}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusColors[lab.status]}`}>
                        {lab.status}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-sm text-slate-400">
                      <span className="font-mono text-xs text-slate-500">{lab.platform}</span>
                      {lab.deadline && (
                        <>
                          <span>·</span>
                          <span>{formatDate(lab.deadline)}</span>
                          {lab.status !== 'completed' && days !== null && (
                            <>
                              <span>·</span>
                              <span className={`font-medium ${urgencyClass(days)}`}>{urgencyLabel(days)}</span>
                            </>
                          )}
                        </>
                      )}
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Progress</span>
                        <span className="font-mono font-medium text-white">{lab.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                          style={{ width: `${lab.progress}%` }}
                        />
                      </div>
                    </div>
                    {lab.notes && <p className="mt-2 text-xs text-slate-500 truncate">{lab.notes}</p>}
                  </div>
                  <div className="flex gap-1 opacity-100 transition [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                    {link && (
                      <a aria-label={`Open ${lab.name} link`} href={link} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-amber-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    )}
                    <button aria-label={`Edit ${lab.name}`} onClick={() => openEdit(lab)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button aria-label={`Delete ${lab.name}`} onClick={() => onDelete(lab.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Skill Lab' : 'Add Skill Lab'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Module Name" required>
            <input pattern={'.*\\S.*'} title="Enter a name containing at least one non-space character" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Machine Learning Specialization" className={inputClass} />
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
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as SkillLabStatus })} className={inputClass}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Progress">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                className="flex-1 accent-amber-500"
              />
              <span className="w-12 text-right font-mono text-sm text-white">{form.progress}%</span>
            </div>
          </Field>
          <Field label="Deadline">
            <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={inputClass} />
          </Field>
          <Field label="URL">
            <input type="url" pattern="[Hh][Tt][Tt][Pp][Ss]?://.+" title="Enter an http or https URL" value={form.url} onChange={(e) => {
              const value = e.target.value
              e.target.setCustomValidity(value && !webLink(value) ? 'Enter an http or https URL.' : '')
              setForm({ ...form, url: value })
            }} placeholder="https://coursera.org/..." className={inputClass} />
          </Field>
          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Current module, exam date..." className={inputClass} />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500">{editing ? 'Save Changes' : 'Add Skill Lab'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
