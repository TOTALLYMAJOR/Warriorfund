import test from 'node:test'
import assert from 'node:assert/strict'
import {saveEstimate,overlap,categories,labels} from '../lib/summary.mjs'
const day='2026-12-17'
const ids=categories.flatMap(([,group])=>group.split(' '))
test('Every ordered pair has one row per family and one group per result',()=>{
  assert.equal(ids.length,21)
  assert.deepEqual([...new Set(ids)].sort(),Object.keys(labels).sort())
  for(const id of ids)for(const next of ids){
    const first=saveEstimate([],id,105,day)
    const rows=saveEstimate(first,next,0,day)
    assert.equal(rows.length,id===next?1:2)
    assert.deepEqual(rows.at(-1),{id:next,cents:0,day})
    assert.equal(first[0].cents,105)
    assert.deepEqual(saveEstimate(rows,next,0,day),rows)
  }
})
test('Invalid amounts, invented identifiers and stale updates cannot replace a valid estimate',()=>{
  const rows=saveEstimate([],'D01',12345,day)
  for(const amount of [NaN,Infinity,-1,0.1,Number.MAX_SAFE_INTEGER+1,undefined,'$123.45'])
    assert.deepEqual(saveEstimate(rows,'D01',amount,day),rows)
  for(const id of ['__proto__','M45','D19',''])assert.deepEqual(saveEstimate(rows,id,10,day),rows)
  for(const date of ['2026-12-16','2026-13-99',''])assert.deepEqual(saveEstimate(rows,'D01',10,date),rows)
  assert.deepEqual(saveEstimate(rows,'M44',100,'2026-12-18'),[{id:'M44',cents:100,day:'2026-12-18'}])
})
test('Surface same-period alternatives, recipient conflicts and pension deductions in either order',()=>{
  for(const pair of ['V01 V03','V03 P01','D01 D15','D01 P01','D15 P01','P02 P12','T11 T12','T11 D01','T12 D15','T11 P01','T12 P02','H41 H46','H42 H43','B07 B09','E01 E06','E03 E04','P02 B09','P01 M44','P01 E01']){
    const rows=pair.split(' ').map(id=>({id}))
    assert.ok(overlap(rows).length>0,pair)
    assert.deepEqual(overlap(rows),overlap(rows.reverse()))
  }
  assert.deepEqual(overlap([{id:'M66'},{id:'D01'}]),[])
  assert.deepEqual(overlap([{id:'E06'},{id:'P12'}]),[])
})
