import type { Competition, Model } from '../types'

export function linkedCompetition(model: Model, competitions: Competition[]): Competition | undefined {
  if (model.competitionId) {
    const matches = competitions.filter((competition) => competition.id === model.competitionId)
    return matches.length === 1 ? matches[0] : undefined
  }
  if (!model.competitionName) return undefined
  const matches = competitions.filter((competition) => competition.name === model.competitionName)
  return matches.length === 1 ? matches[0] : undefined
}
