import test from 'node:test'
import assert from 'node:assert/strict'
import {buildReview} from '../scripts/federal-review.mjs'
import {needs,audiences,topics} from '../lib/federal-needs.mjs'

test('each reviewed family has search language and non-exclusive discovery tags',()=>{
  const {families}=buildReview()
  assert.deepEqual(Object.keys(topics).sort(),families.map(row=>row.id).sort())
  for(const [key,options] of Object.entries({needs,audiences})){
    const ids=new Set(options.map(o=>o.id))
    assert.equal(ids.size,options.length)
    assert.ok(options.every(o=>o.label.trim()))
    for(const [id,row] of Object.entries(topics)){
      const tags=row[key]
      assert.ok(tags.length && tags.every(tag=>ids.has(tag)),id+' '+key)
      assert.equal(tags.length,new Set(tags).size,id+' '+key)
    }
    assert.deepEqual(new Set(Object.values(topics).flatMap(row=>row[key])),ids)
  }
  for(const {id} of families){
    const {aliases}=topics[id]
    assert.ok(aliases.length && aliases.every(alias=>alias.trim()),id)
    assert.equal(aliases.length,new Set(aliases).size,id)
  }
  for(const {hint,art} of needs)assert.ok(hint.trim() && Number.isInteger(art) && art>=0 && art<9)
})

test('needs include guarded records, alternate roles and specific plain-language searches',()=>{
  for(const [id,need,role,words] of [
    ['C18','work','veteran','help starting a farm'],
    ['M57','caregiver','caregiver','respite'],
    ['M66','caregiver','family','caregiver pay'],
    ['M69','family','survivor','champva'],
    ['H02','housing','veteran','housing tonight'],
    ['B11','survivor','family','burial marker'],
    ['V01','mobility','service','vehicle grant'],
    ['M08','care','veteran','emergency room bill']
  ]){
    assert.ok(topics[id].needs.includes(need),id)
    assert.ok(topics[id].audiences.includes(role),id)
    assert.ok(topics[id].aliases.includes(words),id)
  }
})
