import type {Answers,Policy,Question} from './decision'
import {fiscal,vehicleCap} from './financial.mjs'
import {schedule as rates} from './vehicleSchedule.mjs'
const schedule:Record<string,Record<string,number>>=rates

const source='https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/'
const unknown='Not sure'
const purchase=(a:Answers)=>a.goal==='buy'&&a.condition==='qualifying'
const adapt=(a:Answers)=>a.goal==='adapt'&&['qualifying','joint'].includes(a.condition)
const groups=Object.keys(schedule)
const items:Question[]=groups.map(group=>({
  key:'item',title:'Which item matches the invoice?',hint:'Use one exact match. Check the VA schedule if you are unsure.',
  choices:{...Object.fromEntries(Object.keys(schedule[group]).map(name=>[name,name])),unknown:'Other or unsure'},
  when:a=>a.group===group
}))
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100)
const history:Record<string,string>={
  exact:'At exactly 30 years, VA guidance and federal law differ. Ask VA for a written decision before buying.',
  recent:'The usual repeat rule requires more than 30 years since the last assisted vehicle. Check any exception with VA.',
  disaster:'Ask VA about a second vehicle. VA must confirm disaster destruction, no fault on your part and no property insurance compensation.',
  unknown:'Ask VA for the date of your most recent assisted vehicle before buying.'
}
export const vehicle:Policy={
  ...fiscal,version:'FY 2027 · October 1, 2026 through September 30, 2027',
  sources:{
    'Vehicle allowance rate':'https://www.va.gov/disability/compensation-rates/special-benefit-allowance-rates/',
    'Seller payment':'https://uscode.house.gov/us/usc/119-142/t38/s3902/',
    'Repeat grants':'https://uscode.house.gov/us/usc/119-142/t38/s3903/',
    'VA equipment schedule (PDF)':'https://www.rehab.va.gov/PROSTHETICS/psas/Documents/VA-Adaptive-Equipment-Schedule-Automobiles-Other-Conveyances_10_01_2026.pdf',
    'Equipment payment rules':'https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-158.pdf'
  },
  questions:[
    {key:'goal',title:'What do you need help with?',hint:'Get VA approval before buying. If you need both, check each cost separately.',
      choices:{buy:'Buy a specially equipped vehicle',adapt:'Adapt a vehicle for driving or riding'}},
    {key:'condition',title:'Which condition has VA linked to service?',
      hint:'Include conditions treated as service connected under §1151. Veterans and active-duty members can apply. A passenger can use a licensed driver.',
      choices:{qualifying:'Loss or permanent loss of use of a hand or foot, ALS, qualifying vision loss or severe burns',joint:'Only a knee or hip fixed in place (ankylosis)',unknown:'Other, pending or unsure'}},
    {key:'prior',title:'When did you last receive a vehicle with this allowance?',when:purchase,
      choices:{first:'This is my first',over:'More than 30 years ago',exact:'Exactly 30 years ago',recent:'Less than 30 years ago',disaster:'A disaster destroyed it',unknown}},
    {key:'limit',title:'Would this put you over two VA-equipped vehicles?',when:adapt,
      hint:'Count vehicles you can use now and those covered in any four-year period. Household transfers may still count.',
      choices:{within:'No, still within both limits',review:'Yes or unsure'}},
    {key:'group',title:'What are you adding?',when:a=>a.limit==='within',
      hint:'For one item under the October 2026 schedule. Use the last option for repairs or a combined quote.',
      choices:{...Object.fromEntries(groups.map((g,i)=>[g,['Vehicle conversion','Driving aids and extensions','Hand controls and accelerators','Wheelchair restraints and belts','Lifts, hoists and carriers','Braking and steering','Seats and transfers','Other features and accessories'][i]])),unknown:'Repair, bundled cost or unsure'}},
    ...items,
    {key:'age',title:'How old is the equipment?',when:a=>!!a.item&&a.item!=='unknown',
      hint:'Use the manufacture date and the date work is completed.',
      choices:{new:'New, or used for up to one year from manufacture',used:'Used, over one year through five years',old:'Used, over five years',unknown}},
    {key:'years',title:'How many years of depreciation did VA confirm?',when:a=>a.age==='used'||a.age==='old',
      hint:'From first installation to reinstallation. Ask VA about partial years.',
      choices:{0:'None',1:'One',2:'Two',3:'Three',4:'Four',5:'Five or more',unknown}},
    {key:'labor',title:'How is installation billed?',when:a=>a.age==='new'||(a.age==='used'&&a.years!=='unknown'),
      hint:'Check the installer’s NHTSA registration and the labor category on your paperwork.',
      choices:{shop:'Registered installer · in-shop',tech:'Registered installer · high-tech',none:'Factory installed, unregistered or no labor',unknown}}
  ],
  screen(a){
    const buy=a.goal==='buy'
    let hold:string|undefined
    if(a.condition==='unknown')hold='Ask VA to confirm the qualifying disability and service connection. File for disability compensation first if needed.'
    else if(buy)hold=a.condition==='joint'?'Knee or hip ankylosis alone points to adaptive equipment. Start over and choose Adapt a vehicle.':history[a.prior]
    else if(a.limit!=='within')hold='Ask VA to review the vehicle limit. Exceptions can include loss beyond your control, prohibitive repairs or changed physical needs.'
    else if(a.group==='unknown'||a.item==='unknown')hold='Ask VA Prosthetics to price this work. Bring separate item and labor charges. Unlisted items require VA comparison pricing.'
    else if([a.age,a.years,a.labor].includes('unknown'))hold='Confirm equipment age, depreciation and installation details with VA Prosthetics.'
    const fields:Record<string,string>={price:buy?'Vehicle price including taxes, excluding separate equipment ($)':'Item price without labor or vehicle costs ($)'}
    if(a.labor==='tech'||a.labor==='shop')Object.assign(fields,{hours:'Installation hours on invoice',rate:'Invoiced hourly rate ($)',quoted:'Original estimated labor total ($)'})
    return [{id:buy?'V01':'V03',name:buy?'Automobile allowance':'Adaptive equipment',source,hold,fields,
      why:buy?'VA pays the seller directly. Get approval before purchase.':hold?'VA must confirm which equipment you need.':a.item+' · VA must approve this item before purchase. Use the schedule in effect when work is complete.',
      steps:buy?['Apply with VA Form 21-4502 before buying.','Confirm the seller will submit the paperwork and separate any equipment charges.']:
        ['Bring VA Form 10-1394 and an itemized estimate to VA Prosthetics before buying. Confirm medical necessity and any driver evaluation.','Keep the final invoice. VA may reimburse you or pay a registered provider directly.']}]
  },
  calculate(p,a,v){
    if(!v.price)return {hold:'Enter a positive itemized price.'}
    if(p.id==='V01')return {amount:Math.min(v.price,vehicleCap),gap:null,lines:['Lower of the vehicle price with taxes ('+money(v.price)+') and the seller payment limit ('+money(vehicleCap)+').']}
    const cap=schedule[a.group][a.item]*100
    const years=Number(a.years??0)
    const parts=Math.min(v.price,cap*(5-years)/5)
    const lines=[a.item+' · published limit '+money(cap)+'. After '+years*20+'% depreciation, capped at the item price of '+money(v.price)+', equipment is '+money(parts)+'.']
    let labor=0
    if(a.labor==='shop'||a.labor==='tech'){
      const hourly=a.labor==='shop'?13500:14800
      const hours=v.hours/100
      if(!hours||hours>8784||!v.rate||!v.quoted)return {hold:'Check hours and both labor amounts. Use positive figures for this installation.'}
      labor=Math.min(v.quoted,Math.round(Math.min(hourly,v.rate)*v.hours/100))
      lines.push('Labor '+money(labor)+' is the lowest of the estimate ('+money(v.quoted)+'), invoice and schedule amounts for '+hours+' hours at '+money(v.rate)+' and '+money(hourly)+' per hour respectively.')
    }else lines.push('No separate labor for factory equipment, unregistered work or used equipment over five years old.')
    return {amount:parts+labor,gap:null,lines}
  }
}
