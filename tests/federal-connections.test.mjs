import assert from 'node:assert/strict'
import test from 'node:test'
import {buildReview} from '../scripts/federal-review.mjs'
import {projectReview} from '../scripts/federal-web.mjs'
import {relatedPrograms} from '../lib/federal-connections.mjs'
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
