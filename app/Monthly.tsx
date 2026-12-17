'use client'

import {useState} from 'react'
import {localities} from '../lib/localities.mjs'
import {calculator,households,monthly} from '../lib/monthly.mjs'
import {extraScope,calculateExtra,levels} from '../lib/otherEstimates.mjs'
import useLocalDay from './useLocalDay'
import styles from './disclosure.module.css'
import {SaveEstimate} from './VisitEstimates'

type Values=Record<string,string>
export default function Monthly({id,route}:{id:string,route:string}){
  const day=useLocalDay()
  const scope=calculator(id,route,day)
  const [a,set]=useState<Values>({})
  const extra=extraScope(id,route,day)
  if(!scope&&!extra)return null
  const calculated=extra&&calculateExtra(id,route,day,a)
  const estimate=monthly(id,route,day,a)
  function update(key:string,value:string){
    set(prev=>({...prev,[key]:value,...(key==='rating'?{household:''}:key==='credit'?{extended:''}:key==='cause'?{band:''}:{})}))
  }
  function choice(key:string,label:string,options:string[],values?:string[]){
    return <label>{label}
      <select value={a[key]??''} onChange={e=>update(key,e.target.value)}>
        <option value="">Not sure</option>
        {options.map((option,i)=><option key={option} value={values?.[i]??i}>{option}</option>)}
      </select>
    </label>
  }
  function dollars(key:string,label:string){
    return <label>{label}
      <input value={a[key]??''} onChange={e=>update(key,e.target.value)} inputMode={['credit','miles'].includes(key)?'numeric':'decimal'} autoComplete="off" maxLength={12}/>
    </label>
  }
  const pension=id==='P01'||id==='P02'
  const yesNo=['yes','no']
  return <details className={styles.monthly} data-monthly={id}>
    <summary>Estimate my {extra?.unit??'monthly amount'}</summary>
    <p>{extra?.hint??scope}</p>
    {id==='E01'&&<>
      {choice('full','Private US college, 100% level and enough months left?',['Yes','No'],yesNo)}
      {a.full==='yes'&&<>
        {dollars('cost','Eligible net charges this term ($)')}
        {dollars('prior','Annual tuition cap already used ($, enter 0 if none)')}
      </>}
    </>}
    {['E03','E04','E06'].includes(id)&&<>
      {id==='E03'&&choice('service','Confirmed schedule after active duty',['At least 3 continuous years','2 to under 3 years'],['long','short'])}
      {choice('load','College enrollment for the full month',['Full time','Three-quarter time','Half time'])}
    </>}
    {id==='D15'&&<>
      {choice('level','Confirmed SMC level',levels,levels)}
      {choice('household','Who is on the award?',['Veteran alone','Veteran and spouse only'])}
    </>}
    {(id==='T11'||id==='T12')&&<>
      {choice('system','Confirmed retirement plan',['Legacy High-36','Blended Retirement System'],['legacy','brs'])}
      {dollars('base','High-36 monthly basic pay average ($)')}
      {dollars('credit',id==='T11'?'Whole credited years (20–40, no partial year)':'Approved points for retired pay (1–14,400)')}
      {Number(a.credit)>(id==='T11'?30:10800)&&choice('extended','Did your service authorize this credit beyond 30 years under the post-2006 rules?',['Yes','No'],yesNo)}
    </>}
    {id==='M44'&&<>
      {dollars('miles','Approved whole miles each way')}
      {choice('legs','Approved travel',['One way','Round trip'],['1','2'])}
      {choice('prior','One-way deductions already charged this calendar month',['None','1','2','3','4','5','6 or more · cap reached','VA waived the deductible'],['0','1','2','3','4','5','6','waived'])}
    </>}
    {(id==='B07'||id==='B09')&&<>
      {id==='B07'?choice('cause','Which type of death did VA confirm?',route==='B07'?['Service-connected']:route==='B08'?['Non-service-connected']:['Service-connected','Non-service-connected'],route==='B08'?['other']:['service','other']):
        choice('private','Separate private plot eligibility confirmed?',['Yes','No'],yesNo)}
      {choice('band','When did the Veteran die?',['October 2026 to now','October 2025 – September 2026','October 2024 – September 2025','October 2023 – September 2024',...(a.cause==='service'?['Sept 11, 2001 – Sept 2023','Before Sept 11, 2001']:[])])}
      {choice('unpaid','Have you confirmed VA has not paid this allowance?',['Yes','No'],yesNo)}
      {dollars('cost',id==='B07'?'Unreimbursed burial costs ($)':'Unreimbursed private plot costs ($)')}
    </>}
    {id==='D01'&&<>
      {choice('rating','Combined VA rating',Array.from({length:10},(_,i)=>(i+1)*10+'%'),Array.from({length:10},(_,i)=>String(i+1)))}
      {Number(a.rating)>=3&&choice('household','Who is included?',households)}
    </>}
    {id==='M66'&&<>
      <a href="https://www.opm.gov/policy-data-oversight/pay-leave/salaries-wages/2026/locality-pay-area-definitions/" target="_blank" rel="noopener noreferrer">Check your county’s pay area ↗</a>
      {choice('level','VA-confirmed stipend level',['Level one · 62.5%','Level two · 100%'],['1','2'])}
      {choice('area','Veteran’s 2026 pay area',localities.map(r=>r.area),localities.map(r=>r.code))}
    </>}
    {pension&&<>
      {choice('count',id==='P01'?'VA-recognized dependents':'Dependent children',['None',id==='P01'?'One spouse or child':'One child'])}
      {choice('care','VA-confirmed pension level',['Standard','Housebound','Aid and Attendance'])}
      {dollars('income','VA countable income per year in dollars')}
    </>}
    {id==='P12'&&<>
      {choice('spouse','Does the spouse and date rule above apply?',['Yes','No'],yesNo)}
      {a.spouse==='yes'&&<>
        {choice('eight','VA confirmed the eight-year addition?',['Yes','No'],yesNo)}
        {choice('care','VA-confirmed care addition',['None','Housebound','Aid and Attendance'])}
      </>}
    </>}
    <div role="status" aria-atomic="true">
      {calculated?<><strong>Estimated {extra?.unit} · {calculated.value}</strong><p>{calculated.why}</p><p>Based on your entries. The agency confirms the actual amount.</p></>
        :extra?'No estimate yet. Check the supported choices and enter numbers without commas. Confirm other cases with the agency.'
        :estimate?<><strong>Estimated monthly amount · {estimate.monthly}</strong><p>{estimate.why}</p><p>Based on your entries. VA determines eligibility and actual payments.</p></>
        :a.income&&!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(a.income)?'Enter nonnegative dollars without commas, with up to two decimal places.':
        'No estimate yet. Check missing or uncertain details with VA.'}
    </div>
    {id==='M66'&&<a href="https://www.opm.gov/policy-data-oversight/pay-leave/salaries-wages/2026/general-schedule/" target="_blank" rel="noopener noreferrer">Verify OPM salary tables ↗</a>}
    <SaveEstimate id={id} cents={calculated?.cents??estimate?.cents}/>
    <p>These entries stay here and are left out of your checklist.</p>
    <button className="btn secondary" onClick={()=>set({})}>Clear estimate</button>
  </details>
}
