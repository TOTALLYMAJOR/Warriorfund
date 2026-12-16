import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildAudit} from '../scripts/federal-audit.mjs'

const {lineage,matrix,benchmarks}=buildAudit()
const byId=new Map(lineage.map(r=>[r.id,r]))
const count=(rows,key)=>rows.reduce((totals,r)=>{
  totals[r[key]]=(totals[r[key]]??0)+1
  return totals
},{})

test('RULES · reconcile each original route, isolate excluded providers and preserve claimant variants',()=>{
  const index=JSON.parse(readFileSync(new URL('../lib/benefitIndex.json',import.meta.url),'utf8'))
  for(const [id,[name]] of Object.entries(index))assert.equal(byId.get(id)?.name,name,id)
  assert.deepEqual(count(lineage,'status'),{
    Primary:192,Variant:119,Duplicate:6,Process:28,Contact:3,Outside:22,
    Added:66,Evidence:14,'Procedure added':3
  })
  for(const id of ['M49','M63','B06','E23','W25','R19','R22',...Object.keys(index).filter(k=>k.startsWith('N'))]){
    assert.equal(byId.get(id).canonical,'—',id)
    assert.equal(byId.get(id).status,'Outside',id)
  }
  for(const [id,family] of Object.entries({
    H45:'I14',V13:'D07',H21:'M22',M36:'V11',M39:'V09',M40:'V07',
    P14:'P12',P15:'P12',M68:'M69',M70:'M69',M57:'M57',M67:'M66',P04:'P04',D16:'D15'
  }))assert.equal(byId.get(id).canonical,family,id)
  assert.deepEqual(count(matrix,'origin'),{Existing:192,Added:66})
})

test('RULES · only documented fields count, no credit for partial or missing facts',()=>{
  const keys=['eligibility','documents','application','value','timing','interaction','review','source']
  const grades=matrix.flatMap(row=>keys.map(key=>({mark:row[key]})))
  assert.deepEqual(count(grades,'mark'),{D:969,P:470,G:499,'-':126})
  assert.deepEqual(keys.map(k=>matrix.filter(r=>r[k]==='D').length),[236,38,211,13,73,138,2,258])
  assert.equal(matrix.filter(m=>keys.every(k=>['D','-'].includes(m[k]))).length,0)
  assert.equal(new Set(benchmarks.map(b=>b.catalog+'|'+b.item)).size,81)
  assert.deepEqual(count(benchmarks,'assessment'),{
    Existing:33,Expanded:11,Added:25,Procedure:4,Outside:4,Indirect:1,Partial:2,Hold:1
  })
  for(const row of benchmarks)assert.ok(['Outside','Hold'].includes(row.assessment)||row.canonical!=='—',row.item)
})
