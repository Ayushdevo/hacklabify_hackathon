export type CompetitionStatus = 'active' | 'submitted' | 'archived'
export type ModelStatus = 'experimenting' | 'tuning' | 'submitted' | 'final'
export type SkillLabStatus = 'not-started' | 'in-progress' | 'completed'

export interface Competition {
  id: string
  name: string
  platform: string
  deadline: string
  status: CompetitionStatus
  url?: string
  notes?: string
  createdAt: string
}

export interface Model {
  id: string
  name: string
  competitionId?: string
  competitionName?: string
  score?: string
  rank?: string
  status: ModelStatus
  notes?: string
  updatedAt: string
  createdAt: string
}

export interface SkillLab {
  id: string
  name: string
  platform: string
  deadline?: string
  progress: number
  status: SkillLabStatus
  url?: string
  notes?: string
  createdAt: string
}

export interface AppData {
  competitions: Competition[]
  models: Model[]
  skillLabs: SkillLab[]
}

export type Tab = 'competitions' | 'models' | 'skill-labs'
