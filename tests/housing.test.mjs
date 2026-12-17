import test from 'node:test'
import assert from 'node:assert/strict'
import {decide,estimate} from '../lib/decision.ts'
import {housing} from '../lib/housing.ts'

const sah={need:'major',home:'own',grant:'sah',uses:'2',tra:'yes',project:'remodel'}
const cost={charged:'50000',cost:'95000',basis:'200000',debt:'0'}
const calc=(a=sah,v=cost,id='H41',day='2026-12-16')=>estimate(housing,a,id,v,day)
const held=r=>assert.ok('hold' in r,JSON.stringify(r))
test('separate confirmed charged dollars and uses, never subtract TRA twice',()=>{
  assert.equal(calc().amount,8304200)
  assert.equal(calc().gap,1195800)
  assert.equal(calc({...sah,uses:'6'}).amount,0)
  for(const key of ['tra','uses','grant','home','project'])held(calc({...sah,[key]:'unknown'}))
  for(const charged of ['', '-1','500.001','NaN','1e3','133043'])held(calc(sah,{...cost,charged}))
  held(calc(sah,cost,'H41','2027-10-01'))
  held(calc(sah,cost,'H41','2026-09-30'))
  held(calc({...sah,uses:'1',tra:'yes'},cost,'H43'))
})
test('SAH project ceilings and conservative debt treatment',()=>{
  assert.equal(calc(sah,{...cost,cost:'40000.01',basis:'100000.01',debt:'51000'}).amount,7000001)
  assert.equal(calc(sah,{...cost,cost:'40000',debt:'50000'}).amount,7000000)
  assert.equal(calc({...sah,project:'build',uses:'0',tra:'no'},{cost:'200000'}).amount,10000000)
  assert.equal(calc({...sah,project:'lot'},{...cost,cost:'80000',basis:'40000',debt:'10000'}).amount,5000000)
  assert.equal(calc({...sah,project:'adapted'},{...cost,debt:'25000'}).amount,2500000)
  held(calc(sah,{...cost,debt:'250000'}))
})
test('SHA and temporary adaptations respect entitlement, ownership and one use',()=>{
  const sha={...sah,grant:'sha',project:'changes',uses:'0'}
  assert.equal(calc(sha,{cost:'30000'},'H42').amount,2665400)
  held(calc({...sah,home:'family'}))
  for(const [grant,limit] of [['sah',5358500],['sha',956800]]){
    const temp={...sah,home:'temp',grant,tra:'no'}
    assert.equal(calc(temp,{cost:'80000'},'H43').amount,limit)
    held(calc({...temp,tra:'yes'},{cost:'80000'},'H43'))
    held(calc({...temp,tra:'unknown'},{cost:'80000'},'H43'))
  }
})
test('HISA legacy and modern tiers, consent, prescription and portable equipment',()=>{
  const a={need:'bath',home:'rent',permission:'yes',medical:'yes',tier:'high',era:'modern'}
  const v={cost:'8000',paid:'1300'}
  const hisa=(o={},values=v)=>calc({...a,...o},values,'H46')
  assert.equal(hisa().amount,550000)
  assert.equal(hisa().gap,250000)
  assert.equal(hisa({tier:'low'}).amount,70000)
  assert.equal(hisa({era:'legacy',upgrade:'old'}).amount,280000)
  assert.equal(hisa({era:'legacy',tier:'low'},{cost:'5000',paid:'0'}).amount,120000)
  for(const key of ['permission','medical','tier','era'])held(hisa({[key]:'unknown'}))
  held(hisa({need:'portable'}))
  held(hisa({era:'legacy',upgrade:'unknown'}))
  assert.equal(hisa({era:'legacy',upgrade:'new'}).amount,550000)
  const family={home:'family',grant:'unknown',condition:'unknown'}
  held(hisa({...family,permission:'no'}))
  assert.equal(hisa({...family,need:'existing'}).amount,550000)
  held(calc(a,v,'H46','2027-02-31'))
  held(hisa({},{cost:'8000',paid:'6801'}))
  assert.deepEqual(decide(housing,{need:'portable'}).programs.map(p=>p.id),['H47'])
})
