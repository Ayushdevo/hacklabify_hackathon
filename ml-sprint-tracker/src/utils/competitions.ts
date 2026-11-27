import type { Competition, Model } from '../types'

export function linkedCompetition(model: Model, competitions: Competition[]): Competition | undefined {
  if (model.competitionId) return competitions.find((competition) => competition.id === model.competitionId)
  if (!model.competitionName) return undefined
  const matches = competitions.filter((competition) => competition.name === model.competitionName)
  return matches.length === 1 ? matches[0] : undefined
}
