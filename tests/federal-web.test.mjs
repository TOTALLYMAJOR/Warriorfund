import assert from 'node:assert/strict'
import test from 'node:test'
import {buildReview} from '../scripts/federal-review.mjs'
import {projectReview} from '../scripts/federal-web.mjs'
import {stepFor} from '../lib/federal-step.mjs'
import {readFileSync} from 'node:fs'
import {matchFamilies} from '../lib/federal-match.mjs'
import {examples,exampleFor} from '../lib/federal-examples.mjs'

const review=buildReview()
const {catalog:{asOf,families},guidance}=projectReview(review)
const family=id=>families.find(f=>f.id===id)

test('42 reference concepts resolve to existing routes or an explicit boundary',()=>{
  const table=readFileSync(new URL('../docs/benefits/federal/gallery.md',import.meta.url),'utf8')
  const rows=table.split(/\r?\n/).filter(l=>/^\| \d\d \|/.test(l)).map(l=>l.split(' | '))
  const routes=new Set(families.flatMap(f=>f.routes.map(r=>r.id)))
  assert.equal(rows.length,42)
  rows.forEach(([n,title,ids,disposition,fields,limits],i)=>{
    assert.equal(n,'| '+String(i+1).padStart(2,'0'))
    assert.ok(title&&fields&&limits)
    if(disposition==='Boundary')assert.equal(ids,'—')
    else for(const id of ids.split(' '))assert.ok(routes.has(id),id)
  })
})

test('real program examples support local search and cite federal guidance',()=>{
  for(const item of examples){
    assert.equal(exampleFor(item.label)?.id,item.id)
    const results=matchFamilies(families,{query:item.label})
    assert.equal(results[0]?.id,item.programs[0],item.label)
    assert.ok(!family(results[0].id).warning)
    assert.match(item.url,/^https:\/\/[\w.-]+\.gov\//)
    for(const id of item.programs)assert.ok(results.some(r=>r.id===id),item.id+' '+id)
  }
  for(const [query,id] of [['VA Form 10-0383','M01'],['VGLI anniversary','I04'],['additional housing assistance','H41'],['wheelchair rugby','S02']])
    assert.equal(matchFamilies(families,{query})[0]?.id,id,query)
  assert.equal(matchFamilies(families,{query:'I need to increase VGLI but I want to die'})[0].id,'M15')
})

test('only current, fully documented records can personalize a next step',()=>{
  assert.equal(asOf,review.asOf)
  assert.equal(families.length,258)
  assert.equal(families.filter(f=>!f.warning).length,214)
  assert.equal(families.filter(f=>f.hold).length,4)
  assert.equal(families.flatMap(f=>f.routes).length,377)
  for(const row of review.families){
    const item=family(row.id), detail=guidance[row.id]
    const guarded=!!row.hold||!!row.unresolved.length
    assert.equal(!!item.warning,guarded,row.id)
    assert.equal(item.unsure,row.unsure)
    assert.deepEqual(item.routes,row.routes.map(({id,name})=>({id,name})))
    assert.deepEqual(detail.sources,row.sources)
    for(const route of row.routes){
      const selected=detail.routes.find(r=>r.id===route.id)
      assert.equal(selected.url,route.url)
      if(guarded||row.priority==='Immediate'){
        assert.ok(!selected.action)
        assert.equal(stepFor(item,detail,'yes',route.id).text,row.unsure)
      }else{
        assert.equal(stepFor(item,detail,'yes',route.id).text,route.action)
        assert.equal(stepFor(item,detail,'yes',route.id).url,route.url)
      }
      for(const choice of ['no','unsure','skip','unexpected']){
        assert.equal(stepFor(item,detail,choice,route.id).text,row.unsure)
      }
    }
    if(guarded){
      assert.ok(!detail.screen)
      for(const field of row.unresolved) assert.ok(!detail[field])
    }
    if(row.routes.length>1) assert.equal(stepFor(item,detail,'yes').text,row.unsure)
    assert.equal(stepFor(item,detail,'yes','invalid').text,row.unsure)
  }
})

test('a route must belong to the family, and a variant cannot bypass an unresolved caution',()=>{
  const next=(id,route)=>stepFor(family(id),guidance[id],'yes',route)
  assert.match(family('V01').warning,/30 years/)
  assert.match(family('E22').warning,/62/)
  assert.match(family('M08').warning,/emergency/i)
  assert.match(family('B18').warning,/invoice/i)
  assert.equal(next('V01','V02').text,family('V01').unsure)
  assert.equal(next('P12','M68').text,family('P12').unsure)
  assert.notEqual(next('P12','P15').text,next('P12','P14').text)
  assert.notEqual(next('M69','M68').url,next('M69','M69').url)
  assert.match(family('M15').unsure,/988/)
  assert.match(family('H02').unsure,/877-424-3838/)
})
