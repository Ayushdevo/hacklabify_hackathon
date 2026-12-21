import type { AppData, Competition, Model, SkillLab } from '../types'

type RecordValue = Record<string, unknown>
const object = (value: unknown): value is RecordValue =>
  !!value && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const optionalText = (value: unknown) => value === undefined || typeof value === 'string'
const base = (value: RecordValue) => text(value.id) && text(value.name) && text(value.createdAt)
const oneOf = (value: unknown, choices: string[]) => typeof value === 'string' && choices.includes(value)

function competition(value: unknown): value is Competition {
  return object(value) && base(value) && text(value.platform) && text(value.deadline) &&
    oneOf(value.status, ['active', 'submitted', 'archived']) &&
    optionalText(value.url) && optionalText(value.notes)
}
function model(value: unknown): value is Model {
  return object(value) && base(value) && text(value.updatedAt) &&
    oneOf(value.status, ['experimenting', 'tuning', 'submitted', 'final']) &&
    ['competitionId', 'competitionName', 'score', 'rank', 'notes'].every(key => optionalText(value[key]))
}
function lab(value: unknown): value is SkillLab {
  return object(value) && base(value) && text(value.platform) &&
    oneOf(value.status, ['not-started', 'in-progress', 'completed']) &&
    typeof value.progress === 'number' && Number.isFinite(value.progress) &&
    value.progress >= 0 && value.progress <= 100 &&
    optionalText(value.deadline) && optionalText(value.url) && optionalText(value.notes)
}
export function parseStoredData(raw: string): AppData {
  const empty: AppData = { competitions: [], models: [], skillLabs: [] }
  try {
    const value: unknown = JSON.parse(raw)
    if (!object(value)) return empty
    return {
      competitions: Array.isArray(value.competitions) ? value.competitions.filter(competition) : [],
      models: Array.isArray(value.models) ? value.models.filter(model) : [],
      skillLabs: Array.isArray(value.skillLabs) ? value.skillLabs.filter(lab) : [],
    }
  } catch {
    return empty
  }
}
