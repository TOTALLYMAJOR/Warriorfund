import test from 'node:test'
import assert from 'node:assert/strict'
import {exampleForFamily,reviewed,reviewedIds} from '../lib/federalExamples.mjs'
import {buildReview} from '../scripts/federal-review.mjs'

const catalog=buildReview()
const rows=reviewedIds.map(id=>exampleForFamily(id,reviewed))
test('Financial research has scoped examples, source links and hard review cutoffs',()=>{
  assert.equal(rows.length,135)
  for(const row of rows){
    const family=catalog.families.find(f=>f.id===row.id)
    assert.ok(family)
    assert.notEqual(family.priority,'Immediate')
    for(const url of [row.source,row.reference].filter(Boolean)){
      const parsed=new URL(url)
      assert.equal(parsed.protocol,'https:')
      assert.ok(/\.(gov|mil)$/.test(parsed.hostname)||parsed.hostname==='corp.commissaries.com')
    }
    assert.ok(row.note&&row.basis&&row.value)
    assert.doesNotMatch(row.value,/\$0\b|you qualify|you will receive/i)
    assert.equal(row.kind==='amount',row.value.includes('$'))
    const next=new Date(row.through)
    next.setUTCDate(next.getUTCDate()+1)
    assert.ok(exampleForFamily(row.id,row.through))
    for(const day of ['2026-12-16','2027-02-30','',next.toISOString().slice(0,10)])assert.equal(exampleForFamily(row.id,day),undefined)
    for(const route of family.routes.filter(r=>r.id!==row.id))assert.equal(exampleForFamily(row.id,reviewed,route.id),undefined)
  }
})
test('Expense caps, waivers and alternate awards have distinct meanings',()=>{
  const get=id=>exampleForFamily(id,reviewed)
  assert.match(get('P04').value,/less countable income/)
  assert.match(get('D15').note,/Includes basic/)
  assert.match(get('C11').value,/9.25/)
  assert.match(get('T01').basis,/cost cap/)
  assert.equal(exampleForFamily('T01','2027-01-01'),undefined)
  assert.equal(get('M57').kind,'fee')
  assert.match(get('W26').value,/historical/)
  assert.equal(get('I12').kind,'fee')
  assert.equal(get('M15'),undefined)
  assert.equal(get('B18'),undefined)
})
