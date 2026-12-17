import test from 'node:test'
import assert from 'node:assert/strict'
import {estimate} from '../lib/decision.ts'
import {vehicle} from '../lib/vehicle.ts'
import {schedule} from '../lib/vehicleSchedule.mjs'
import {published} from '../lib/financial.mjs'

const auto={goal:'buy',condition:'qualifying',prior:'first'}
const eq={goal:'adapt',condition:'joint',limit:'within',group:'Driving Controls',item:'Brake Only Hand Control',age:'new',labor:'shop'}
const bill={price:'1300',hours:'2',rate:'150',quoted:'250'}
const calc=(a,v,day='2026-12-17')=>estimate(vehicle,a,a.goal==='buy'?'V01':'V03',v,day)
test('FY 2027 discovery precision and every listed equipment line',()=>{
  assert.match(published('V01','2026-12-17').text,/27,908\.90 /)
  let count=0
  for(const [group,items] of Object.entries(schedule))for(const [item,price] of Object.entries(items)){
    assert.ok(Number.isSafeInteger(price)&&price>=0)
    assert.equal(calc({...eq,group,item,labor:'none'},{price:'100000'}).amount,price*100,item)
    count++
  }
  assert.equal(count,152)
  assert.equal(calc({...eq,item:'Mechanical Column Mount Hand Control'},{...bill,price:'1900',quoted:'280'}).amount,193800)
})
test('seller payment and exact anniversary',()=>{
  assert.equal(calc(auto,{price:'12345.67'}).amount,1234567)
  assert.equal(calc({...auto,prior:'over'},{price:'35000'}).amount,2790890)
  for(const change of [{prior:'exact'},{prior:'recent'},{prior:'disaster'},{prior:''},{condition:'joint'},{condition:'unknown'}])
    assert.ok(calc({...auto,...change},bill).hold)
  for(const price of ['0','','-2','12.345'])assert.ok(calc(auto,{price}).hold)
  assert.ok(calc(auto,bill,'2027-10-01').hold)
})
test('equipment, labor caps, depreciation and unsupported paths',()=>{
  assert.equal(calc(eq,bill).amount,137600)
  assert.equal(calc(eq,{...bill,quoted:'400'}).amount,139600)
  assert.equal(calc({...eq,labor:'tech'},{...bill,quoted:'400'}).amount,142200)
  assert.equal(calc(eq,{...bill,rate:'100'}).amount,132600)
  assert.equal(calc({...eq,labor:'none'},{price:'451.39'}).amount,45139)
  assert.equal(calc({...eq,age:'used',years:'2'},bill).amount,92560)
  assert.equal(calc({...eq,age:'old',years:'4'},bill).amount,22520)
  for(const change of [{limit:'review'},{age:'unknown'},{group:'Driving Aids'},{labor:'unknown'},{age:'used',years:'unknown'}])
    assert.ok(calc({...eq,...change},bill).hold)
  assert.ok(calc(eq,{...bill,hours:'999999999'}).hold)
  assert.ok(calc(eq,bill,'2026-09-30').hold)
})
