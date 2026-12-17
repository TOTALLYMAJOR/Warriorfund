import assert from 'node:assert/strict'
import test from 'node:test'
import {calculateExtra,extraScope} from '../lib/otherEstimates.mjs'
import {published} from '../lib/financial.mjs'

const day='2026-12-17'
const value=(id,a,route='',date=day)=>calculateExtra(id,route,date,a)?.value
test('Full-month college tables and academic-year cap',()=>{
  for(const [id,service,rates] of [
    ['E03','long',['$2,601.00','$1,950.75','$1,300.50']],
    ['E03','short',['$2,110.00','$1,582.50','$1,055.00']],
    ['E04','',['$508.00','$408.00','$253.00']],
    ['E06','',['$1,621.00','$1,281.00','$939.00']]
  ])rates.forEach((expected,i)=>assert.equal(value(id,{load:String(i),service}),expected))
  const a={full:'yes',cost:'5000',prior:'30000'}
  assert.equal(value('E01',a),'$908.34')
  assert.equal(value('E01',{...a,prior:'30908.34'}),'$0.00')
  for(const prior of ['','-1','30908.35','NaN','1e3'])assert.equal(value('E01',{...a,prior}),undefined)
  assert.equal(value('E01',a,'','2027-08-01'),undefined)
  assert.equal(value('E03',{load:'0'}),undefined)
})
test('SMC base table including housebound, never combined with ordinary compensation',()=>{
  const rates=[[5077.26,5340,5603.26,5988,6374.14,6749,7124.70,10180.65,11677.45,4567.24],[5304.76,5567.50,5830.76,6215.50,6601.64,6976.50,7352.20,10408.15,11904.95,4794.74]]
  for(const [i,level] of ['L','L ½','M','M ½','N','N ½','O/P','R1','R2/T','S'].entries()){
    for(const household of ['0','1'])assert.equal(Number(value('D15',{level,household}).replace(/[$,]/g,'')),rates[household][i])
  }
  assert.equal(value('D15',{level:'K',household:'0'}),undefined)
  assert.equal(value('D15',{level:'S',household:'1'},'','2026-11-30'),undefined)
})
test('Retirement uses authorized credit, rounded multiplier and lower whole dollars',()=>{
  for(const [system,active,reserve] of [['legacy','$3,000.00','$1,972.00'],['brs','$2,400.00','$1,578.00']]){
    assert.equal(value('T11',{system,base:'6001.99',credit:'20'}),active)
    assert.equal(value('T12',{system,base:'6000',credit:'4735'}),reserve)
  }
  for(const credit of ['20.5','19','41',''])assert.equal(value('T11',{system:'brs',base:'6000',credit}),undefined)
  for(const [id,credit] of [['T11','40'],['T12','14400']]){
    const a={system:'legacy',base:'6000',credit}
    assert.equal(value(id,a),undefined)
    assert.equal(value(id,{...a,extended:'yes'}),'$6,000.00')
  }
})
test('Burial and private plots stay separate and already paid expenses hold',()=>{
  const a={unpaid:'yes',cause:'other',cost:'2500',private:'yes',band:'0'}
  for(const [band,expected] of ['$1,032.00','$1,002.00','$978.00','$948.00'].entries()){
    for(const id of ['B07','B09'])assert.equal(value(id,{...a,band:String(band)}),expected)
  }
  assert.equal(value('B07',{...a,cause:'service',cost:'800'}),'$800.00')
  assert.equal(value('B07',{...a,cause:'service',band:'5'}),'$1,500.00')
  assert.equal(value('B07',{...a,unpaid:'no'}),undefined)
  assert.equal(value('B09',{...a,private:'no'}),undefined)
  assert.equal(value('B07',a,'B07'),undefined)
  assert.match(published('B07',day,{route:'B08'}).text,/1,032/)
})
test('Mileage uses one vehicle, one-way deductions and monthly threshold',()=>{
  const a={miles:'20',legs:'2',prior:'0'}
  for(const [prior,expected] of [['0','$10.60'],['5','$13.60'],['6','$16.60'],['waived','$16.60'],['7',undefined]])assert.equal(value('M44',{...a,prior}),expected)
  assert.equal(value('M44',{...a,legs:'1'}),'$5.30')
  assert.equal(value('M44',{...a,miles:'1'}),'$0.00')
  assert.equal(value('M44',{...a,miles:'1',legs:'1',prior:'waived'}),'$0.42')
})
test('Unsupported routes, incomplete inputs and expired windows suppress estimates',()=>{
  for(const [id,route] of [['E01','E09'],['E03','E11'],['D15','D19'],['M44','M48'],['M44','M46']])assert.equal(extraScope(id,route,day),undefined)
  for(const id of ['E01','E03','E04','E06','M44','D15','B07','B09','T11','T12']){
    assert.equal(value(id,{}),undefined)
    assert.equal(extraScope(id,'','2027-12-01'),undefined)
  }
})
