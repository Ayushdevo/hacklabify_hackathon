import assert from 'node:assert/strict'
import {test} from 'node:test'
import {webLink} from '../src/utils/links.ts'

test('credential-bearing and non-web URLs are not clickable', () => {
  for (const url of ['https://user:password@example.com','https://user@example.com','javascript:alert(1)','/relative']) {
    assert.equal(webLink(url), undefined)
  }
  assert.equal(webLink('https://example.com/contest'), 'https://example.com/contest')
})
