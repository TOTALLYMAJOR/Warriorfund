import assert from 'node:assert/strict'
import test from 'node:test'
import {buildReview} from '../scripts/federal-review.mjs'
import {projectReview} from '../scripts/federal-web.mjs'
import {relatedPrograms,shortlist} from '../lib/federal-connections.mjs'
import {topics,needs} from '../lib/federal-needs.mjs'
import {matchFamilies} from '../lib/federal-match.mjs'

test('every family is reachable through shared needs with all routes preserved',()=>{
  const {catalog:{families}}=projectReview(buildReview())
  const byId=new Map(families.map(f=>[f.id,f]))
  const offered=new Set(needs.flatMap(n=>matchFamilies(families,{need:n.id}).map(m=>m.id)))
  const visited=new Set(['M57'])
  const routes=new Set()
  for(const id of visited){
    const family=byId.get(id)
    assert.ok(offered.has(id),id)
    family.routes.forEach(r=>routes.add(r.id))
    const matches=relatedPrograms(family,families)
    assert.ok(matches.length>0,id)
    assert.equal(new Set(matches.map(m=>m.id)).size,matches.length)
    for(const other of matches){
      assert.notEqual(other.id,id)
      assert.ok(byId.has(other.id))
      assert.ok(needs.some(n=>n.label===other.reason&&[id,other.id].every(key=>topics[key].needs.includes(n.id))))
      visited.add(other.id)
    }
  }
  assert.equal(visited.size,258)
  assert.equal(routes.size,377)
  assert.equal([...visited].filter(id=>byId.get(id).warning).length,44)
  assert.deepEqual(relatedPrograms(byId.get('M57'),families).slice(0,2).map(m=>m.id),['M66','C07'])
})

test('anonymous interview leads with relevant federal options across roles',()=>{
  const {catalog:{families}}=projectReview(buildReview())
  const programs=new Map(families.map(f=>[f.id,f]))
  for(const [answers,targets] of [
    ['veteran leaving unsure work','W20 T06'],
    ['veteran left rated dependents','M22 E06 M69'],
    ['veteran left unsure mobility','H46 M47 M44'],
    ['veteran left unsure costs','P01 C11'],
    ['veteran left rated work','W01 E01'],
    ['carer partner daily break','M57 M66'],
    ['carer parent working leave','C07 M57'],
    ['family partner rated coverage','M69 E06'],
    ['loss partner paid survivor','P12 B07 P02'],
    ['carer parent driving travel','M44 M47'],
    ['veteran left rated unsure','M22 E06'],
    ['loss parent claim unsure','P23'],
    ['loss partner planning funeral','B01 B07'],
    ['veteran left unsure unsure','']
  ]){
    const ids=shortlist(answers.split(' '))
    assert.equal(ids.length,new Set(ids).size)
    for(const id of ids)assert.ok(programs.has(id),id)
    for(const id of targets.split(' ').filter(Boolean))assert.ok(ids.slice(0,3).includes(id),answers+' '+id)
    if(!answers.endsWith(' costs'))assert.ok(!ids.includes('P01'),answers)
    if(answers.startsWith('loss parent'))assert.ok(!ids.includes('P02'))
    if(answers.startsWith('loss'))assert.ok(!ids.includes('W01'))
  }
})
