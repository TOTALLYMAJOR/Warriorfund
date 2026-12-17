import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {groups,support} from '../lib/support.mjs'
import {published} from '../lib/financial.mjs'
import {monthly} from '../lib/monthly.mjs'
import {localities} from '../lib/localities.mjs'

const day='2026-12-17'
const pay=(id,a,route='',date=day)=>monthly(id,route,date,a)?.monthly
test('Every catalog family has exactly one published or nonnumeric disclosure',()=>{
  const {families}=JSON.parse(readFileSync(new URL('../lib/federal-catalog.generated.json',import.meta.url)))
  const ids=groups.flatMap(([ids])=>ids.split(' '))
  assert.equal(families.length,258)
  assert.equal(ids.length,232)
  assert.equal(new Set(ids).size,ids.length)
  for(const {id} of families)assert.equal(Number(!!published(id,day))+Number(!!support(id)),1,id)
})
test('VA basic compensation uses each household row and holds for unsupported cases',()=>{
  assert.equal(pay('D01',{rating:'1'}),'$186.92')
  assert.equal(pay('D01',{rating:'2',household:'1'}),'$369.50')
  for(let i=0;i<12;i++){
    let last=0
    for(let j=3;j<=10;j++){
      const n=Number(pay('D01',{rating:String(j),household:String(i)}).replace(/[$,]/g,''))
      assert.ok(n>last)
      last=n
    }
  }
  assert.equal(pay('D01',{rating:'10',household:'7'}),'$4,474.47')
  assert.equal(pay('D01',{rating:'7'}),undefined)
  assert.equal(pay('D01',{rating:'3',household:'12'}),undefined)
})
test('Primary caregiver tiers, unknown and legacy cases',()=>{
  assert.equal(new Set(localities.map(r=>r.code)).size,58)
  for(const {code,area,salary} of localities){
    assert.ok(area&&Number.isInteger(salary)&&salary>0)
    assert.ok(pay('M66',{area:code,level:'2'}))
  }
  assert.equal(pay('M66',{area:'CHI',level:'1'},'M67'),'$2,119.84')
  assert.equal(pay('M66',{area:'CHI',level:'2'}),'$3,391.75')
  for(const area of ['','00','Chicago','__proto__'])assert.equal(pay('M66',{area,level:'1'}),undefined)
  assert.equal(pay('M66',{area:'CHI',level:'1'},'M93'),undefined)
  assert.equal(pay('M66',{area:'CHI',level:'1'},'','2027-01-01'),undefined)
})
test('Annual pension difference is floored monthly, never negative or inferred from blanks',()=>{
  const a={count:'0',care:'0',income:'6000'}
  assert.equal(pay('P01',a),'$1,005.00')
  assert.equal(pay('P02',a),'$510.00')
  assert.equal(pay('P02',a,'P03'),undefined)
  assert.equal(pay('P01',{...a,income:'99999'}),'$0.00')
  assert.equal(pay('P01',{count:'1',care:'2',income:'0'}),'$2,977.00')
  for(const income of ['','1.234','1e4','-5','  '])assert.equal(pay('P01',{...a,income}),undefined)
})
test('DIC holds without spouse confirmation, on other routes or outside rate dates',()=>{
  const a={spouse:'yes',eight:'yes',care:'2'}
  assert.equal(pay('P12',a),'$2,570.52')
  assert.equal(pay('P12',{...a,spouse:'no'}),undefined)
  for(const route of ['P14','P15'])assert.equal(pay('P12',a,route),undefined)
  for(const date of ['2026-11-30','2027-12-01'])assert.equal(pay('P12',a,'',date),undefined)
})
