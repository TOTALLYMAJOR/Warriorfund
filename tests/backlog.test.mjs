import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const tasks = read('BACKLOG.md').split('\n').filter(line => line.startsWith('| ')).slice(1)
test('tasks trace to sources, earlier dependencies and concrete acceptance', () => {
  const ids = new Map()
  const sources = read('docs/sources.md')
  for (const row of tasks) {
    const fields = row.split('|').slice(1,-1).map(x => x.trim())
    assert.equal(fields.length, 6, row)
    const [id, refs, deps, status, title, criteria] = fields
    assert.match(id, /^[A-Z]+$/)
    assert.ok(!ids.has(id), id)
    for (const ref of refs.split(' ')) assert.ok(ref && sources.includes('## ' + ref + ' —'), ref)
    assert.match(status, /^(ready|pending|verified|held)$/)
    if (deps !== '-') for (const dep of deps.split(' ')) {
      assert.ok(ids.has(dep), id + ' needs ' + dep)
      if (['ready','verified'].includes(status)) assert.equal(ids.get(dep),'verified', dep)
    }
    assert.ok(title && criteria.length > 45, id)
    if (status === 'verified') assert.ok(read('docs/verification.md').includes('['+id+']'),id)
    ids.set(id,status)
  }
  for (const id of 'QUOTE HOUSE AUTO LIFE SPORT CARE FAMILY STATEMENT REVIEW CLAIM BILL ITEMS ASSIGN PRIVACY REFER QA SCORE'.split(' ')) assert.ok(ids.has(id), id)
  assert.equal(ids.get('RELEASE'),'held')
})
test('internal Markdown links resolve', () => {
  for (const file of ['README.md','BACKLOG.md']) for (const [,p] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if (!p.startsWith('https:')) assert.ok(existsSync(new URL('../'+p,import.meta.url)),p)
  }
})
