import {test} from 'node:test'
import assert from 'node:assert/strict'
import {queries,expected} from './search-benchmark.mjs'
import {discover, guides, answers, catalog} from '../lib/discovery.mjs'
import {buildIndex} from '../scripts/benefit-index.mjs'

test('FIND · every December probe reaches its intended first step on both directories',()=>{
  assert.equal(queries.length,49)
  assert.equal(queries.length,expected.length)
  for(const [i,q] of queries.entries()){
    const {answer,tools}=discover(q)
    assert.equal(answer?.id??tools[0],expected[i],q)
  }
})
test('FIND · literal tokens, plain language and safe recovery',()=>{
  for(const [q,expected] of [
    ['D.I.C.', 'dic'],['  Tra ', 'temporary'],['I need a break from caregiving','respite'],
    ['I help my husband and need a break','respite'],['My spouse passed away','survivor'],
    ['I rent and need a safer shower','shower'],['I got a letter from VA','notice'],
    ['I have nowhere to sleep tonight','shelter'],['My VA claim was denied','appeal'],
    ['I need a ride to my appointment','ride'],['I need a ramp I can move','portable'],
    ['My caregiver application was denied','caregiverDecision'],['contested claim','contested'],
    ['my husband passed away and I need help with rent','rent'],
    ['I am a caregiver and got a bill from VA','bill'],
    ['VA denied my health care treatment','treatment'],
    ['I received an eviction notice','shelter'],['Can VA help pay for a funeral?','burialCosts'],
    ['my parent died and I need money for burial','burialCosts'],['I need emergency care','emergency'],
    ['My treatment was denied','treatment'],['VA denied my health care application','appeal'],
    ['My wife died and I might lose my home','shelter'],
    ['I am a caregiver and need training','training'],['caregiver help','family'],
    ['housing help','housing'],['I lost my spouse and need somewhere to stay tonight','shelter'],
    ['I am a caregiver and my treatment was denied','treatment'],
    ['I received a Board decision','board'],['I need crisis support','crisis']
  ]){
    const result=discover(q)
    assert.equal(result.answer?.id??result.group,expected,q)
  }
  for(const q of ['dic','tra','D.I.C.'])assert.deepEqual(discover(q).tools,[])
  for(const q of ['eviction notice','I need emergency care','crisis','Board decision','VA bill']){
    assert.ok(discover(q,'Vehicles').answer,q)
  }
  assert.deepEqual(discover('wheelchair van').tools,['auto','purchase'])
  assert.equal(discover('wheelchair').tools.length,4)
  assert.equal(discover('training').answer?.id!=='temporary',true)
  assert.equal(discover('medical').answer?.id!=='dic',true)
  assert.equal(discover('van','Housing').filtered,true)
  for(const q of ['privateCANARY','constructor','__proto__','zzsds','...']){
    const r=discover(q)
    assert.ok(!r.answer&&!r.group&&!r.tools.length&&!r.references.length,q)
  }
})
test('RULES · source IDs, URLs, index and guide actions agree with the reviewed chapters',()=>{
  assert.deepEqual(catalog,buildIndex())
  assert.equal(Object.keys(catalog).length,370)
  const choices=Object.values(guides).flatMap(g=>g.choices)
  assert.equal(new Set(choices.map(c=>c.id)).size,choices.length)
  // Catch a valid but unrelated VA destination or a missing high-priority choice.
  assert.deepEqual(Object.fromEntries(choices.map(c=>[c.id,c.source])),{
    respite:'M57', training:'M65', stipend:'M66', coverage:'M69', caregiverCoverage:'M68',
    shelter:'H01', rent:'H11', shower:'H46', portable:'H47', adaptation:'H41', temporary:'H43',
    burial:'B01', burialCosts:'B07', dic:'P12', survivorPension:'P02', deathClaim:'I19', pendingClaim:'P26',
    appeal:'R01', contested:'R08', board:'R09', treatment:'R11', caregiverDecision:'R12', debt:'R13', bill:'R14'
  })
  assert.deepEqual(Object.fromEntries(Object.values(answers).filter(a=>a.phone).map(a=>[a.id,a.phone])),{
    shelter:'877-424-3838', burial:'800-535-1117', crisis:'988', emergency:'911'
  })
  for(const item of [...choices,...Object.values(answers)]){
    const [title,url]=catalog[item.source]
    assert.ok(title&&item.step&&item.summary&&item.link&&item.title,item.id)
    assert.match(url,/^https:\/\/([\w.-]+\.)?va\.gov\//)
    assert.equal(answers[item.id],item)
  }
  for(const [title,url] of Object.values(catalog)){
    assert.ok(title)
    assert.equal(new URL(url).protocol,'https:')
  }
})
