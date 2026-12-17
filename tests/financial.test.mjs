import test from 'node:test'
import assert from 'node:assert/strict'
import {published} from '../lib/financial.mjs'
import {readFileSync} from 'node:fs'

const day='2026-12-17'
test('Only verified families get public figures or payment factors, never an estimate',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../lib/federal-catalog.generated.json',import.meta.url)))
  const rows=catalog.families.map(f=>published(f.id,day)).filter(Boolean)
  assert.equal(rows.filter(r=>r.variable).length,6)
  assert.equal(rows.filter(r=>!r.variable).length,24)
  for(const row of rows){
    assert.match(row.source,/^https:\/\/(?:www\.(?:va|govinfo)|www\.caregiver\.va|comptroller\.war)\.gov\//)
    assert.doesNotMatch(row.text,/your estimate|you qualify|you will receive/i)
    assert.ok(!row.variable||!row.text.includes('$'))
  }
  assert.match(published('I10',day).text,/40,000.*Life coverage/)
  assert.match(published('M44',day).text,/41.5¢ per approved mile/)
  assert.equal(published('H47',day),undefined)
})

test('Suppress stale or undated program amounts independently of other dates',()=>{
  for(const date of ['','2026-09-30','2027-10-01'])assert.equal(published('H41',date),undefined)
  assert.match(published('H41','2027-09-30').text,/133,042/)
  assert.equal(published('D07','2026-11-30'),undefined)
  assert.equal(published('E01','2027-08-01'),undefined)
  assert.equal(published('I10','2027-03-17'),undefined)
})

test('Alternative TRA and HISA limits stay separate and sensitive to known history',()=>{
  assert.match(published('H43',day).text,/53,585.*or.*9,568/)
  assert.doesNotMatch(published('H43',day,{grant:'sha'}).text,/53,585/)
  for(const [era,tier,upgrade,limit] of [['legacy','low','','1,200'],['legacy','high','old','4,100'],['legacy','high','new','6,800'],['modern','low','','2,000']]){
    assert.ok(published('H46',day,{era,tier,upgrade}).text.includes(limit))
  }
})
