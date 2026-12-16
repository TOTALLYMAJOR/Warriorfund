import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildDiscovery,nextStep} from '../scripts/federal-discovery.mjs'
import {readDecisions,buildReview} from '../scripts/federal-review.mjs'

const base=buildDiscovery()
const result=buildReview()
const get=id=>result.families.find(x=>x.id===id)

test('RULES · trace each previously partial field and caution to one dated disposition',()=>{
  const expected=base.families.flatMap(r=>[...r.unresolved,...(r.hold?['hold']:[])].map(f=>r.id+'.'+f))
  assert.equal(expected.length,308)
  assert.deepEqual(result.decisions.map(d=>d.id+'.'+d.field).sort(),expected.sort())
  assert.deepEqual(result.coverage.before,base.coverage.after)
  assert.equal(result.coverage.applicable,1938)
  assert.equal(result.decisions.filter(d=>d.field==='review').length,122)
  assert.equal(result.decisions.filter(d=>d.field==='hold').length,24)
  for(const d of result.decisions){
    const r=get(d.id)
    assert.ok(d.prior && d.guidance!==d.prior && d.sources.length)
    for(const s of d.sources)assert.ok(r.sources.some(x=>x.url===s.url))
    if(d.field==='hold'){
      assert.equal(r.hold,d.result==='K'?d.guidance:'')
      assert.ok(nextStep(r).check.includes(d.guidance))
    }else{
      assert.equal(r.grades[result.fields.indexOf(d.field)],d.result)
      assert.equal(r.unresolved.includes(d.field),d.result==='P')
    }
  }
})

test('RULES · preserve route identities, safeguards and distinct claimants in guidance',()=>{
  assert.equal(result.mode,'guidance-only')
  assert.equal(result.families.length,258)
  assert.equal(result.families.flatMap(r=>r.routes).length,377)
  for(const [i,r] of result.families.entries()){
    const a=base.families[i]
    assert.equal(r.id,a.id)
    assert.deepEqual(r.evidenceIds,a.evidenceIds)
    assert.equal(r.baseline,a.grades)
    assert.equal(r.auditGrades,a.baseline)
    assert.deepEqual(r.routes.slice(1),a.routes.slice(1))
    assert.deepEqual(r.sources.slice(0,a.sources.length),a.sources)
    for(const [j,g] of [...a.grades].entries())if(g!=='P')assert.equal(r.grades[j],g)
    for(const c of ['no','unsure','skip'])assert.equal(nextStep(r,c).next,r.unsure)
    if(r.priority==='Immediate'||r.hold)assert.equal(nextStep(r,'yes',r.id).next,r.unsure)
  }
  assert.match(get('H23').review,/lender/i)
  assert.match(get('H23').review,/eligibility/i)
  assert.match(get('H33').timing,/14/)
  assert.match(get('H33').timing,/90/)
  assert.match(get('H02').unsure,/877-424-3838/)
  assert.throws(()=>nextStep(get('H02'),'yes','P15'))
})

test('RULES · reject omissions, duplicate keys, unrelated changes, unsafe evidence and invented states',()=>{
  const rows=readDecisions()
  const first=rows[0]
  const replace=patch=>[ {...first,...patch},...rows.slice(1)]
  for(const invalid of [rows.slice(1),[...rows,first],replace({field:'source'}),replace({result:'approved'}),
    replace({guidance:''}),replace({sources:[]}),replace({sources:[{title:'Test',url:'https://va.gov.invalid/'}]})]){
    assert.throws(()=>buildReview(invalid))
  }
})

test('RULES · documents 232 former partials without counting any caution as coverage',()=>{
  assert.deepEqual(result.coverage.after,{D:1886,P:52,G:0,'-':126})
  assert.equal(result.coverage.complete,218)
  assert.equal(result.families.filter(r=>!r.hold && !r.unresolved.length).length,214)
  assert.equal(result.families.filter(r=>r.priority==='Immediate' && r.unresolved.length).length,1)
  assert.deepEqual(result.families.filter(r=>r.hold).map(r=>r.id).sort(),['B18','E22','M08','V01'])
  const items=result.decisions
  assert.equal(new Set(items.map(d=>d.id)).size,178)
  for(const [field,before,after] of [
    ['review',122,39],['documents',78,8],['timing',63,5],['value',19,0],['eligibility',2,0]
  ]){
    const cell=result.coverage.byField[field]
    assert.equal(cell.before.P,before)
    assert.equal(cell.after.P,after)
    assert.equal(cell.after.D-cell.before.D,before-after)
  }
  const frozen=buildReview(readDecisions().map(d=>d.field==='hold'?{...d,result:'K'}:d))
  assert.equal(frozen.families.filter(r=>r.hold).length,24)
  assert.deepEqual(frozen.coverage,result.coverage)
  const partial=buildReview(readDecisions().map(d=>d.field==='hold'?d:{...d,result:'P'}))
  assert.deepEqual(partial.coverage.after,base.coverage.after)
})

test('RULES · urgent help and scope limits survive in the current record',()=>{
  assert.match(nextStep(get('M15'),'yes').next,/988/)
  assert.match(nextStep(get('M08'),'yes').next,/911/)
  assert.match(get('M08').hold,/72-hour/)
  assert.match(get('B18').documents,/invoice.*Retain/i)
  assert.doesNotMatch(get('B18').documents,/no invoice is required/)
  assert.match(get('E22').hold,/62/)
  assert.match(get('V01').hold,/exactly 30/i)
  assert.match(get('M66').check,/10-307/)
  assert.match(get('M66').check,/February 19, 2019/)
  assert.match(get('B16').review,/Air Force/)
  assert.match(get('B16').review,/reconsideration/)
  assert.match(get('B14').review,/flag eligibility/)
  assert.match(get('H11').review,/supervisory/)
  assert.match(get('H16').review,/informal hearing/)
  assert.match(get('H36').check,/uncured default/)
  assert.match(get('F05').value,/122,062/)
  assert.match(get('C16').check,/2027 Dairy/)
  assert.ok(get('M71').unresolved.includes('review'))
  for(const id of ['I01','I04']){
    assert.match(get(id).review,/determination/)
    assert.ok(get(id).sources.some(s=>s.url.endsWith('section-9.7')))
  }
  for(const id of ['I02','I18','F23'])assert.ok(get(id).unresolved.includes('review'))
  assert.ok(get('S04').unresolved.includes('documents'))
  assert.ok(get('S07').unresolved.includes('review'))
  assert.match(get('S08').screen,/low vision/)
  assert.equal(get('S08').screen,get('S08').routes[0].screen)
  assert.equal(get('S09').screen,get('S09').routes[0].screen)
  assert.match(get('S09').timing,/closed/)
  for(const id of ['M66','P23','H33','R15']){
    assert.equal(get(id).hold,'')
    assert.equal(get(id).action,get(id).unsure)
    assert.equal(get(id).routes[0].action,get(id).unsure)
  }
})
