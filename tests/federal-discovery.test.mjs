import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildAudit} from '../scripts/federal-audit.mjs'
import {buildDiscovery, readResearch, nextStep} from '../scripts/federal-discovery.mjs'

const audit=buildAudit()
const {families,coverage}=buildDiscovery()
const get=id=>families.find(row=>row.id===id)

test('RULES · preserve all 258 families, original evidence and applicable denominators',()=>{
  assert.equal(families.length,258)
  assert.deepEqual(families.map(r=>r.id),audit.matrix.map(r=>r.id))
  assert.equal(coverage.before.D,969)
  assert.equal(coverage.before.G,499)
  assert.equal(coverage.before.P,470)
  for(const row of families){
    const original=audit.matrix.find(x=>x.id===row.id)
    assert.deepEqual(row.evidenceIds,original.ids.split(' '))
    assert.equal(row.sources[0].url,original.url)
    assert.ok(row.screen && row.action && row.question && row.check && row.unsure)
    assert.ok(row.sources.every(x=>x.title && /^https:\/\/[\w.-]+\.(gov|mil)\//.test(x.url)))
    assert.equal(new Set(row.sources.map(x=>x.url)).size,row.sources.length)
    for(let i=0;i<8;i++)assert.equal(row.grades[i]==='-',row.baseline[i]==='-')
  }
  assert.equal(coverage.applicable,1938)
  assert.deepEqual(coverage.after,{D:1654,P:284,G:0,'-':126})
  assert.deepEqual(Object.values(coverage.byField).map(x=>x.after.D),[256,177,258,116,195,258,136,258])
  assert.equal(coverage.complete,89)
  assert.equal(families.filter(r=>r.hold).length,24)
  assert.equal(families.reduce((n,r)=>n+r.unresolved.length,0),284)
  assert.equal(coverage.after.D+coverage.after.P+coverage.after.G,1938)
  assert.equal(coverage.after.D,families.map(x=>x.grades).join('').split('D').length-1)
  assert.equal(coverage.complete,families.filter(r=>!/[GP]/.test(r.grades)).length)
  assert.ok(!get('N01')&&!get('R22')&&!get('H45')&&!get('M49'))
  assert.ok(get('I14').evidenceIds.includes('H45'))
})

test('RULES · unknown, negative and skipped responses keep an exit and never collect notes',()=>{
  for(const row of families){
    for(const response of ['yes','no','unsure','skip']){
      const result=nextStep(row,response)
      assert.equal(result.id,row.id)
      assert.equal(result.mode,'guidance-only')
      assert.ok(result.next && result.url && result.check)
      if(response!=='yes')assert.equal(result.next,row.unsure)
      assert.ok(!('answer' in result || 'eligible' in result || 'amount' in result || 'deadline' in result))
    }
    assert.deepEqual(nextStep(row),nextStep(row,'unsure'))
  }
  assert.throws(()=>nextStep(get('M08'),{freeText:'example'}),/choice/)
  assert.throws(()=>nextStep(get('M08'),'unexpected'),/choice/)
})

test('RULES · urgent help precedes matching, filing, cost or paperwork',()=>{
  for(const id of ['M08','M15','M16','M17','H02','H11','H32']){
    const row=get(id)
    assert.equal(row.priority,'Immediate')
    assert.equal(nextStep(row,'yes').next,row.unsure)
    assert.match(row.unsure,/911|877-424-3838|servicer now/)
  }
  assert.match(get('M08').timing,/72 hours/)
  assert.match(get('M08').timing,/90 days/)
  assert.match(get('M15').unsure,/988/)
  assert.match(get('M66').review,/higher.level/i)
  assert.match(get('M57').review,/patient advocate/i)
  assert.match(get('H15').review,/informal review/i)
  assert.match(get('H33').review,/servicer/i)
  assert.match(get('R15').timing,/30.day/)
  assert.match(get('P23').timing,/year|12 months/i)
})

test('RULES · ambiguous or superseded guidance stays with the deciding office',()=>{
  for(const id of ['V01','H43','I18','B18','B19','E22','W23','F30']){
    const row=get(id)
    assert.ok(row.hold,id)
    assert.equal(nextStep(row,'yes').next,row.unsure)
    assert.equal(nextStep(row,'yes').hold,row.hold)
  }
  assert.match(get('I18').unsure,/OSGLI/)
  assert.match(get('B18').documents,/no invoice/i)
  assert.doesNotMatch(get('B18').action,/purchase evidence/)
  assert.match(get('H43').timing,/2027/)
  assert.match(get('V01').timing,/anniversary/)
  assert.match(get('E22').hold,/62/)
  assert.match(get('W23').hold,/Soto/)
})

test('RULES · route selection keeps dependent, survivor and caregiver criteria separate',()=>{
  const paths=families.flatMap(x=>x.routes)
  assert.equal(paths.length,377)
  assert.equal(new Set(paths.map(x=>x.id)).size,377)
  assert.equal(families.filter(x=>x.routes.length>1).length,47)
  assert.match(get('P02').screen,/for a spouse/i)
  assert.match(get('P18').screen,/eight-year/i)
  assert.match(nextStep(get('P12'),'yes').next,/spouse, child and parent/)
  assert.match(nextStep(get('P12'),'yes','P15').next,/21P-535/)
  assert.match(nextStep(get('P12'),'yes','P14').next,/21P-534/)
  assert.doesNotMatch(nextStep(get('P02'),'yes','P03').next,/marriage/)
  assert.match(nextStep(get('P18'),'yes','P19').next,/21-2680/)
  assert.match(nextStep(get('M69'),'yes','M68').next,/caregiver team/)
  assert.match(nextStep(get('M69'),'yes','M70').next,/relationship/)
  assert.throws(()=>nextStep(get('P12'),'yes','P03'),/Unknown route/)
  assert.throws(()=>nextStep(get('M22'),'yes','H21'),/Unknown route/)
  for(const row of families){
    for(const route of row.routes){
      const answer=nextStep(row,'yes',route.id)
      assert.equal(answer.next,row.hold || row.priority==='Immediate'?row.unsure:route.action)
      assert.equal(nextStep(row,'unsure',route.id).next,row.unsure)
      assert.deepEqual(answer.alternatives.map(x=>x.id),row.routes.map(x=>x.id))
    }
  }
})

test('RULES · protect current high-risk guidance against superseded excerpts',()=>{
  assert.match(get('I18').unsure,/qualified alternate.*incapacity/i)
  assert.ok(get('I18').sources.some(s=>s.url.endsWith('/section-9.14')))
  assert.match(get('I18').timing,/cashed or deposited/)
  assert.match(get('M08').timing,/30 days of receiving/)
  assert.match(get('M66').value,/legacy.*25%/i)
  assert.match(get('M66').review,/10-307/)
  assert.match(get('M75').interaction,/birth mother.*enrolled.*VA expense/)
  assert.match(get('B19').timing,/two years after burial/i)
  assert.match(get('E10').screen,/below seven/)
  assert.match(get('E10').action,/written relocation request/)
  for(const id of ['C14','C15','C16'])assert.match(get(id).hold,/December 18, 2026/)
  for(const id of ['S08','S09'])assert.ok(get(id).unresolved.includes('eligibility'))
})

test('RULES · reject incomplete, repeated, untraceable or misgraded research',()=>{
  const data=readResearch()
  const alter=change=>{
    const copy=structuredClone(data)
    change(copy)
    assert.throws(()=>buildDiscovery(copy))
  }
  alter(x=>x.rows.pop())
  alter(x=>x.rows.push(x.rows[0]))
  alter(x=>x.rows[0].question='')
  alter(x=>x.rows[0].unsure='')
  alter(x=>x.rows[0].refs.push('UNMAPPED'))
  alter(x=>x.sources[0].url='https://va.gov.example.org/unsafe')
  alter(x=>x.sources.push(x.sources[0]))
  alter(x=>x.rows[0].grades='--------')
  alter(x=>x.rows[0].grades='GGGGGGGG')
  alter(x=>x.rows[0].name='Another program')
  alter(x=>x.rows[0].priority='Auto-approve')
  alter(x=>x.rows[0].refs=[x.rows[1].refs[0]])
  alter(x=>x.rows[0].screen=' ')
  alter(x=>x.sources[0].url='https://person@www.va.gov/')
})
