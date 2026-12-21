import assert from 'node:assert/strict'
import {test} from 'node:test'
import {parseStoredData} from '../src/utils/storage.ts'

test('malformed records do not crash charts or hide valid siblings', () => {
  const base = {id:'a',name:'Example',createdAt:'2026-12-21'}
  const lab = {...base, platform:'Kaggle', progress:40, status:'in-progress'}
  const model = {...base, updatedAt:'2026-12-21', status:'experimenting'}
  const competition = {...base, platform:'Kaggle', deadline:'2026-12-31', status:'active'}
  const result = parseStoredData(JSON.stringify({
    competitions:[null, 42, competition, {...competition, status:'bogus'}],
    models:[model, {...model, score:123}],
    skillLabs:[lab, {...lab, progress:'40'}, {...lab, progress:101}],
  }))
  assert.deepEqual(result, {competitions:[competition], models:[model], skillLabs:[lab]})
  assert.deepEqual(parseStoredData('{'), {competitions:[], models:[], skillLabs:[]})
})
