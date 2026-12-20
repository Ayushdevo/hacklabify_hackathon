import assert from 'node:assert/strict'
import {test} from 'node:test'
import {daysUntil,formatDate,urgencyClass,urgencyLabel} from '../src/utils/dates.ts'

test('malformed saved dates do not turn into fabricated deadlines',()=>{
  for(const date of ['2025-02-29','2026-02-30','2026-13-01','bad','2026-01-01T14:00:00Z']){
    const days=daysUntil(date)
    assert.ok(Number.isNaN(days))
    assert.equal(formatDate(date),'Unknown date')
    assert.equal(urgencyLabel(days),'Unknown deadline')
    assert.equal(urgencyClass(days),'text-slate-500')
  }
  assert.equal(formatDate('2024-02-29'),'Feb 29, 2024')
})
