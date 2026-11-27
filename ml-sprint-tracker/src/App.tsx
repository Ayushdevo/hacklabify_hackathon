import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { StatsCards } from './components/StatsCards'
import { CompetitionsTab } from './components/CompetitionsTab'
import { ModelsTab } from './components/ModelsTab'
import { SkillLabsTab } from './components/SkillLabsTab'
import { linkedCompetition } from './utils/competitions'
import { daysUntil } from './utils/dates'
import type { Tab, Competition, Model, SkillLab } from './types'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'competitions', label: 'Competitions', icon: '🏆' },
  { id: 'models', label: 'Models', icon: '🧠' },
  { id: 'skill-labs', label: 'Skill Labs', icon: '📚' },
]

function App() {
  const { data, update, storageError } = useLocalStorage()
  const [activeTab, setActiveTab] = useState<Tab>('competitions')

  const activeCompetitions = data.competitions.filter((c) => c.status === 'active').length
  const modelsInProgress = data.models.filter((m) => m.status !== 'final').length
  const skillLabsDue = data.skillLabs.filter(
    (l) => l.deadline && l.status !== 'completed' && daysUntil(l.deadline) <= 7 && daysUntil(l.deadline) >= 0
  ).length
  const avgProgress =
    data.skillLabs.length > 0
      ? Math.round(data.skillLabs.reduce((sum, l) => sum + l.progress, 0) / data.skillLabs.length)
      : 0

  const upsert = <T extends { id: string }>(list: T[], item: T): T[] => {
    const idx = list.findIndex((x) => x.id === item.id)
    if (idx >= 0) {
      const next = [...list]
      next[idx] = item
      return next
    }
    return [...list, item]
  }

  const saveCompetition = (comp: Competition) =>
    update((d) => ({
      ...d,
      competitions: upsert(d.competitions, comp),
      models: d.models.map((model) => linkedCompetition(model, d.competitions)?.id === comp.id
        ? { ...model, competitionId: comp.id, competitionName: comp.name }
        : model),
    }))

  const deleteCompetition = (id: string) =>
    update((d) => ({
      ...d,
      competitions: d.competitions.filter((c) => c.id !== id),
      models: d.models.map((model) => linkedCompetition(model, d.competitions)?.id === id
        ? { ...model, competitionId: undefined, competitionName: undefined }
        : model),
    }))

  const saveModel = (model: Model) =>
    update((d) => ({ ...d, models: upsert(d.models, model) }))

  const deleteModel = (id: string) =>
    update((d) => ({ ...d, models: d.models.filter((m) => m.id !== id) }))

  const saveSkillLab = (lab: SkillLab) =>
    update((d) => ({ ...d, skillLabs: upsert(d.skillLabs, lab) }))

  const deleteSkillLab = (id: string) =>
    update((d) => ({ ...d, skillLabs: d.skillLabs.filter((l) => l.id !== id) }))

  const loadDemo = () => {
    const now = new Date()
    const inDays = (n: number) => {
      const d = new Date(now)
      d.setDate(d.getDate() + n)
      return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
    }
    const housePricesId = crypto.randomUUID()
    update(() => ({
      competitions: [
        {
          id: housePricesId,
          name: 'House Prices - Advanced Regression',
          platform: 'Kaggle',
          deadline: inDays(14),
          status: 'active',
          url: 'https://www.kaggle.com/c/house-prices-advanced-regression-techniques',
          notes: 'Focus on feature engineering + stacking',
          createdAt: now.toISOString(),
        },
        {
          id: crypto.randomUUID(),
          name: 'Predicting Heart Disease',
          platform: 'DrivenData',
          deadline: inDays(5),
          status: 'active',
          url: 'https://www.drivendata.org/',
          createdAt: now.toISOString(),
        },
      ],
      models: [
        {
          id: crypto.randomUUID(),
          name: 'XGBoost v2 - log transform',
          competitionId: housePricesId,
          competitionName: 'House Prices - Advanced Regression',
          score: '0.12451',
          rank: '#89 / 4000',
          status: 'tuning',
          notes: 'Added neighborhood clustering features',
          updatedAt: now.toISOString(),
          createdAt: now.toISOString(),
        },
      ],
      skillLabs: [
        {
          id: crypto.randomUUID(),
          name: 'Machine Learning Specialization',
          platform: 'Coursera',
          deadline: inDays(30),
          progress: 65,
          status: 'in-progress',
          url: 'https://www.coursera.org/specializations/machine-learning-introduction',
          notes: 'Week 3 - Neural Networks',
          createdAt: now.toISOString(),
        },
        {
          id: crypto.randomUUID(),
          name: 'Intro to Deep Learning',
          platform: 'Kaggle Learn',
          progress: 100,
          status: 'completed',
          createdAt: now.toISOString(),
        },
      ],
    }))
  }

  const isEmpty =
    data.competitions.length === 0 && data.models.length === 0 && data.skillLabs.length === 0

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">ML Sprint Tracker</h1>
              <p className="text-xs text-slate-500">Competitive machine learning dashboard</p>
            </div>
          </div>
          {isEmpty && (
            <button
              onClick={loadDemo}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-600 hover:text-white"
            >
              Load demo data
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {storageError && (
          <p role="alert" className="mb-4 text-sm text-amber-300">
            Changes could not be saved in this browser. They may be lost when you reload.
          </p>
        )}
        <StatsCards
          activeCompetitions={activeCompetitions}
          modelsInProgress={modelsInProgress}
          skillLabsDue={skillLabsDue}
          avgProgress={avgProgress}
        />

        <div className="mt-8 flex gap-1 rounded-xl border border-slate-800 bg-slate-900/50 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === 'competitions' && (
            <CompetitionsTab
              competitions={data.competitions}
              onSave={saveCompetition}
              onDelete={deleteCompetition}
            />
          )}
          {activeTab === 'models' && (
            <ModelsTab
              models={data.models}
              competitions={data.competitions}
              onSave={saveModel}
              onDelete={deleteModel}
            />
          )}
          {activeTab === 'skill-labs' && (
            <SkillLabsTab
              skillLabs={data.skillLabs}
              onSave={saveSkillLab}
              onDelete={deleteSkillLab}
            />
          )}
        </div>
      </main>
    </div>
  )
}

export default App
