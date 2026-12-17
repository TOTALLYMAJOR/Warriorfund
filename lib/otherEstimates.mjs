import {applies,published} from './financial.mjs'

// Exact table values in cents, not percentages of the full-time award.
const college={E03:[260100,195075,130050],short:[211000,158250,105500],E04:[50800,40800,25300],E06:[162100,128100,93900]}
export const levels=['L','L ½','M','M ½','N','N ½','O/P','R1','R2/T','S']
const smc=[
  [507726,534000,560326,598800,637414,674900,712470,1018065,1167745,456724],
  [530476,556750,583076,621550,660164,697650,735220,1040815,1190495,479474]
]
const training='College only, for a complete month. Use your school-certified enrollment. Excludes supplements, partial months and less than half time.'
const retirement=' Use your approved High-36 monthly average without allowances. Initial pay only. Excludes disability retirement, REDUX, lump sums, offsets and cost-of-living increases.'
const scopes={
  E01:['tuition coverage','Only for a private US college at the 100% benefit level with sufficient entitlement. Use eligible net tuition and mandatory fees for this term. Exclude Yellow Ribbon and living expenses.'],
  E03:['monthly amount',training+' Use the VA-confirmed service schedule after leaving active duty.'],
  E04:['monthly amount',training],E06:['monthly amount',training],
  D15:['monthly amount','Use the SMC letter on your VA award. These are total basic rates. Do not add ordinary disability pay. Excludes dependent parents, children, spouse care supplements, K additions and protected Q rates.'],
  T11:['gross monthly pay','Active duty with whole years of credit only. Ask your service to calculate partial years.'+retirement],
  T12:['gross monthly pay','Reserve or National Guard. Use points approved for retired pay. Points alone cannot establish eligibility or a start date.'+retirement],
  B07:['burial cost limit','For eligible unpaid claims only. Check for an automatic VA payment first. Exclude plot, transport and costs paid by others.'],
  B09:['plot cost limit','Only for a separately eligible private plot after a non-service-connected death. Exclude government cemeteries, amounts already paid and burial expenses.'],
  M44:['trip reimbursement','For one approved personal vehicle trip by a Veteran. Use the VA-approved distance each way, once per vehicle. An unscheduled visit may cover only the return trip.']
}
export function extraScope(id,route,day){
  if(!Object.hasOwn(scopes,id)||!applies(id,route)||!published(id,day))return
  const [unit,hint]=scopes[id]
  return {unit,hint}
}
const usd=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const cents=s=>typeof s==='string'&&/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):NaN
const whole=s=>typeof s==='string'&&/^(0|[1-9]\d{0,4})$/.test(s)?Number(s):NaN
const show=(n,why)=>({cents:n,value:usd(n),why})
export function calculateExtra(id,route,day,a){
  if(!extraScope(id,route,day))return
  if(id==='E01'){
    const cost=cents(a.cost),prior=cents(a.prior)
    if(a.full!=='yes'||!(cost>0)||!(prior>=0&&prior<=3090834))return
    return show(Math.min(cost,3090834-prior),'Lesser of net fees and the $30,908.34 academic-year cap less '+usd(prior)+' already used. Paid to the school.')
  }
  if(['E03','E04','E06'].includes(id)){
    if(id==='E03'&&!['short','long'].includes(a.service))return
    const rate=college[id==='E03'&&a.service==='short'?'short':id][whole(a.load)]
    if(rate)return show(rate,'Published college rate for one full month at the selected enrollment level.')
    return
  }
  if(id==='D15'){
    const rate=smc[whole(a.household)]?.[levels.indexOf(a.level)]
    if(rate)return show(rate,'VA basic rate for SMC-'+a.level+'. This replaces the ordinary basic rate.')
    return
  }
  if(id==='T11'||id==='T12'){
    const base=cents(a.base),credit=whole(a.credit),reserve=id==='T12'
    if(!(base>0)||!['legacy','brs'].includes(a.system))return
    if(reserve?!(credit>0&&credit<=14400):!(credit>=20&&credit<=40))return
    if(credit>(reserve?10800:30)&&a.extended!=='yes')return
    const years=reserve?Math.round(credit*100/360):credit*100
    const bp=Math.round(years*(a.system==='legacy'?2.5:2))
    return show(Math.floor(base*bp/1000000)*100,(reserve?credit+' points ÷ 360 → ':'')+(years/100)+' years. '+usd(base)+' × '+(bp/100)+'%, rounded down to whole dollars before deductions.')
  }
  if(id==='M44'){
    const miles=whole(a.miles),legs=whole(a.legs),prior=a.prior==='waived'?6:whole(a.prior)
    if(!(miles>0&&miles<=9999)||![1,2].includes(legs)||!(prior<=6))return
    const gross=miles*legs*415
    const deduction=Math.min(gross,3000*Math.min(legs,6-prior))
    return show(Math.round((gross-deduction)/10),miles*legs+' miles × $0.415 less '+usd(Math.round(deduction/10))+' deductible. Approximate to the nearest cent. Other expenses excluded.')
  }
  const cost=cents(a.cost)
  if(!(cost>0)||a.unpaid!=='yes')return
  const service=id==='B07'&&a.cause==='service'
  if(id==='B07'&&(!['service','other'].includes(a.cause)||(route==='B08'&&service)||(route==='B07'&&!service)))return
  if(id==='B09'&&a.private!=='yes')return
  const band=whole(a.band)
  const cap=[103200,100200,97800,94800][band]
  if(!cap&&!(service&&(band===4||band===5)))return
  const limit=service?(band===5?150000:200000):cap
  return show(Math.min(cost,limit),'Planning limit using the lower of your unreimbursed costs and '+usd(limit)+' for this period. VA checks the expenses known at notice of death. Do not combine allowances automatically.')
}
