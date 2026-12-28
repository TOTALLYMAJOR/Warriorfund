import test from 'node:test'
import assert from 'node:assert/strict'
import {buildReview} from '../scripts/federal-review.mjs'
import {matchFamilies} from '../lib/federal-match.mjs'
import {discover} from '../lib/discovery.mjs'
import {audiences,needs,topics} from '../lib/federal-needs.mjs'

const {families}=buildReview()
const search=(query,options)=>matchFamilies(families,{query,...options})
const ids=results=>results.map(r=>r.id)
const guarded=families.filter(f=>f.hold||f.unresolved.length).map(f=>f.id)

test('every federal route can be found by ID and full title without duplicating a family',()=>{
  for(const family of families){
    assert.equal(search(family.name)[0]?.id,family.id,family.name)
    for(const route of family.routes){
      for(const key of [route.id.toLowerCase(),route.name]){
        const results=search(key)
        assert.equal(results[0]?.id,family.id,key)
        if(route.id!==family.id)assert.equal(results[0].routeId,route.id,key)
        assert.equal(new Set(ids(results)).size,results.length,key)
      }
    }
  }
})

test('only documented records can move up for an audience, and alternatives remain available',()=>{
  const all=search('')
  assert.equal(all.length,258)
  assert.equal(guarded.length,44)
  assert.deepEqual(ids(search('',{guardedOnly:true})).sort(),[...guarded].sort())
  for(const {id:audience} of audiences){
    const ordered=search('',{audience})
    assert.deepEqual(ids(ordered).sort(),ids(all).sort())
    assert.ok(topics[ordered[0].id].audiences.includes(audience))
    assert.ok(!guarded.includes(ordered[0].id))
    assert.deepEqual(ordered.filter(x=>guarded.includes(x.id)),all.filter(x=>guarded.includes(x.id)))
  }
  for(const {id:need} of needs){
    const matches=search('',{need})
    assert.ok(matches.length)
    assert.deepEqual(ids(matches).sort(),Object.keys(topics).filter(key=>topics[key].needs.includes(need)).sort())
  }
})

test('federal matching respects whole program names and plain requests',()=>{
  for(const [query,first] of [
    ['PCAFC','M66'],['caregiver pay','M66'],['I need a break from caregiving','M57'],
    ['a burial marker','B11'],['TRA','H43'],['D.I.C.','P12'],['VR&E','W01'],
    ['help paying rent','H11'],['VET TEC','E22'],['help starting a farm','C18'],
    ['HUD-VASH','H15'],['Second automobile allowance','V01']
  ]){
    const result=search(query)[0]
    assert.equal(result?.id,first,query)
    assert.ok(result.reason)
  }
  assert.equal(search('DIC for a child')[0].routeId,'P14')
  assert.equal(search('health care')[0].id,'M01')
  assert.ok(!ids(search('appeal')).includes('M66'))
  assert.ok(!ids(search('medical')).includes('P12'))
  assert.ok(!ids(search('training')).includes('H43'))
  assert.deepEqual(search('privatecanaryqzx'),[])
  assert.deepEqual(search('?#!'),[])
  assert.deepEqual(search('farm',{need:'care'}),[])
})

test('everyday needs distinguish housing, pending claims and VA notice types',()=>{
  for(const [query,id] of [
    ['We are sleeping in our van','shelter'],['I have no roof over my head','shelter'],
    ['My wife died with a claim still open','pendingClaim'],['I have to pay VA back','debt'],
    ['My VA medical bill looks wrong','bill'],['VA denied my treatment','treatment'],
    ['I received a contested claim decision','contested'],['VA denied my caregiver application','caregiverDecision']
  ])assert.equal(discover(query).answer?.id,id,query)
  assert.equal(discover('I got mail from the VA').group,'notice')
  assert.equal(discover('I need a place to live').group,'housing')
  assert.equal(search('We are sleeping in our van')[0].id,'H02')
})

test('asking where to sleep reaches VA outreach without redirecting sleep care',()=>{
  for(const query of ['a place to sleep','somewhere tonight','somewhere to sleep','Where can I sleep?','Where can we sleep tonight?']){
    assert.equal(discover(query).answer?.id,'shelter',query)
    assert.equal(search(query,{need:'caregiver',audience:'service'})[0]?.id,'H02',query)
  }
  assert.notEqual(discover('sleep apnea treatment').answer?.id,'shelter')
})

test('urgent searches survive a wrong topic or audience',()=>{
  for(const [query,first] of [
    ['I might hurt myself','M15'],['immediate danger','M15'],['need emergency care','M08'],
    ['we have nowhere to stay','H02'],['housing tonight','H02'],['I received an eviction notice','H02'],
    ['I need a place tonight','H02'],['I need somewhere to sleep tonight','H02']
  ])assert.equal(search(query,{need:'education',audience:'caregiver'})[0]?.id,first,query)
})

test('personal safety and shelter requests reach the right contact across topics',()=>{
  for(const [intent,first,queries] of [
    ['crisis','M15',[
      'I can’t keep myself safe','I cannot stay safe tonight',"I don't feel safe",
      'I am going to take my own life','My son wants to end his own life',
      'I need help with rent and I do not feel safe'
    ]],
    ['shelter','H02',[
      'I don’t have anywhere to stay','We do not have a place to sleep',
      'My family has no place to go','I have no place to live',
      'I’m sleeping outside tonight','We are living in our van and need help'
    ]]
  ]){
    for(const q of queries){
      assert.equal(discover(q,'Vehicles').answer?.id,intent,q)
      assert.equal(search(q,{need:'education',audience:'caregiver'})[0]?.id,first,q)
    }
  }
  for(const q of ['I feel safe','How can I keep myself safe?','I have a place to stay',
    'I want to take my life insurance with me','I need a place to live','Sleeping outside is not allowed at work']){
    assert.ok(!['crisis','shelter'].includes(discover(q).answer?.id),q)
    assert.ok(!ids(search(q)).some(id=>['M15','H02'].includes(id)),q)
  }
  assert.equal(discover('I am sleeping outside tonight and need emergency care').answer?.id,'emergency')
})

test('crisis language takes precedence over unrelated references to death and payment',()=>{
  for(const query of ['I want to die','I might hurt myself',"I don't want to live",'I want to end it all',
    'My son says he wants to die','My husband needs help with rent and is suicidal','988']){
    assert.equal(discover(query,'Vehicles').answer?.id,'crisis',query)
    assert.deepEqual(ids(search(query)),['M15'],query)
  }
  assert.equal(discover('I need a place tonight','Vehicles').answer?.id,'shelter')
  assert.deepEqual(ids(search('emergency suicide treatment')),['M15','M17'])
  assert.equal(discover('Post 911 GI Bill').answer?.id,'education')
  assert.equal(search('I applied for PCAFC and was denied')[0].id,'M66')
  assert.equal(search('FMLA caregiver leave')[0].id,'C07')
})

test('plain situations preserve several distinct next steps before asking for details',()=>{
  for(const query of [
    "I'm caring for my husband, and it's becoming difficult to work.",
    'Looking after my wife is affecting my job'
  ])assert.deepEqual(ids(search(query,{audience:'caregiver'})).slice(0,3),['M66','M57','M65'])
  assert.deepEqual(ids(search('I lost someone')).slice(0,3),['P12','B01','B07'])
  assert.deepEqual(ids(search('I am leaving military service')).slice(0,3),['W12','T06','I04'])
  assert.equal(search('My partner died. Can I finish a pending claim?')[0].id,'P23')
  assert.equal(search('I need a break from caring for my wife')[0].id,'M57')
  assert.equal(search('I care for my spouse and face eviction')[0].id,'H02')
})
