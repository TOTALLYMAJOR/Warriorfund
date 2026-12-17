import {localities} from './localities.mjs'
import {applies,published} from './financial.mjs'

// Dec 2026 VA basic compensation, in cents. Columns 30% through 100%.
// Rows follow VA's table order. Same six households with and without one child.
const basic=[
  [57236,82449,117368,148668,187355,217783,244734,408037],
  [64036,91549,128668,162268,203255,235983,265134,430787],
  [69436,98849,137768,173168,215955,250583,281534,449045],
  [74836,106149,146868,184068,228655,265183,297934,467303],
  [62636,89749,126468,159568,200055,238383,261134,426295],
  [68036,97049,135568,170468,212755,246983,277534,444553],
  [61736,88449,124968,157768,197955,229883,258334,423251],
  [69036,98149,137068,172268,214855,249283,280134,447447],
  [74436,105449,146168,183168,227555,263883,296534,465705],
  [79836,112749,155268,194068,240255,278483,312934,483963],
  [67136,95749,134068,168668,210655,244483,274734,441509],
  [72536,103049,143168,179568,223355,259083,291134,459767]
]
export const households=['Veteran alone','Spouse','Spouse and one parent','Spouse and two parents','One parent','Two parents','One child','Spouse and one child','Spouse, one child and one parent','Spouse, one child and two parents','One child and one parent','One child and two parents']
const pension={
  P01:[[18069,22081,30141],[23662,27672,35730]],
  P02:[[12121,14813,19371],[15863,18547,23107]]
}
const scope={
  D01:'Basic monthly rate only. Use VA-recognized dependents. The child rows cover one child under 18. Other children, special compensation and spouse care supplements need VA review.',
  M66:'For a VA-designated primary caregiver. Choose the Veteran’s official pay area, which can include nearby counties. Ask VA about protected legacy rates.',
  P01:'For one Veteran with zero or one dependent. Married Veteran couples and larger households need a separate table. Use annual income after VA exclusions.',
  P02:'For a surviving spouse with zero or one dependent child. Child-only claims and larger households need a separate table. Use annual income after VA exclusions.',
  P12:'For a surviving spouse when the Veteran died on or after January 1, 1993. Base rate plus confirmed care and eight-year additions only. Ask VA about child payments.'
}
export function calculator(id,route,day){
  if(!Object.hasOwn(scope,id)||!published(id,day))return
  if(!applies(id,route))return
  return scope[id]
}
const dollars=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const amount=s=>typeof s==='string'&&/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN
const result=(cents,why)=>({cents,monthly:dollars(cents),why})
const index=(s,max)=>typeof s==='string'&&/^(0|[1-9]\d?)$/.test(s)&&Number(s)<=max?Number(s):-1

export function monthly(id,route,day,a){
  if(!calculator(id,route,day))return
  if(id==='D01'){
    const rating=index(a.rating,10)
    if(rating<1)return
    const household=index(a.household,11)
    if(rating<=2)return result(rating===1?18692:36950,'Dependents do not increase the basic rate at 10% or 20%.')
    if(household<0)return
    return result(basic[household][rating-3],rating*10+'% VA rating · '+households[household]+'.')
  }
  if(id==='M66'){
    const area=localities.find(row=>row.code===a.area)
    if(!area||!['1','2'].includes(a.level))return
    const salary=area.salary*100
    const first=a.level==='1'
    return result(Math.round(salary*(first?5:8)/96),'2026 GS-4 step 1 · '+dollars(salary)+' ÷ 12 × '+(first?'62.5%':'100%')+'. Confirm the locality and stipend with VA.')
  }
  if(id==='P12'){
    if(a.spouse!=='yes'||!['yes','no'].includes(a.eight)||index(a.care,2)<0)return
    const extra=(a.eight==='yes'?37384:0)+[0,20431,43615][Number(a.care)]
    return result(176053+extra,'$1,760.53 base + '+dollars(extra)+' in selected additions. Child amounts excluded.')
  }
  const count=index(a.count,1),care=index(a.care,2),income=amount(a.income)
  if(count<0||care<0||!Number.isInteger(income))return
  const limit=pension[id][count][care]*100
  return result(Math.max(0,Math.floor((limit-income)/1200))*100,dollars(limit)+' annual limit less '+dollars(income)+' countable income, divided by 12 and rounded down to whole dollars. VA also checks net worth.')
}
