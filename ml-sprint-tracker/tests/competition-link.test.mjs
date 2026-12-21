import assert from 'node:assert/strict'
import {test} from 'node:test'
import {linkedCompetition} from '../src/utils/competitions.ts'

test('duplicate IDs are ambiguous even when legacy names are unique', () => {
  const some = {id: 'duplicate', name: 'A'}
  const other = {id: 'duplicate', name: 'B'}
  assert.equal(linkedCompetition({competitionId: 'duplicate', competitionName: 'A'}, [some, other]), undefined)
  assert.equal(linkedCompetition({competitionId: 'duplicate'}, [some]), some)
  assert.equal(linkedCompetition({competitionName: 'A'}, [some, other]), some)
})
