'use client'

import {useState} from 'react'
import {localities} from '../lib/localities.mjs'
import {calculator,households,monthly} from '../lib/monthly.mjs'
import useLocalDay from './useLocalDay'
import styles from './disclosure.module.css'

type Values=Record<string,string>
export default function Monthly({id,route}:{id:string,route:string}){
  const day=useLocalDay()
  const scope=calculator(id,route,day)
  const [a,set]=useState<Values>({})
  if(!scope)return null
  const estimate=monthly(id,route,day,a)
  function update(key:string,value:string){
    set(prev=>({...prev,[key]:value,...(key==='rating'?{household:''}:{})}))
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
      <input value={a[key]??''} onChange={e=>update(key,e.target.value)} inputMode="decimal" autoComplete="off" maxLength={12}/>
    </label>
  }
  const pension=id==='P01'||id==='P02'
  const yesNo=['yes','no']
  return <details className={styles.monthly} data-monthly={id}>
    <summary>Estimate my monthly amount</summary>
    <p>{scope}</p>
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
      {estimate?<><strong>Estimated monthly amount · {estimate.monthly}</strong><p>{estimate.why}</p><p>Based on your entries. VA determines eligibility and actual payments.</p></>
        :a.income&&!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(a.income)?'Enter nonnegative dollars without commas, with up to two decimal places.':
        'No estimate yet. Check missing or uncertain details with VA.'}
    </div>
    {id==='M66'&&<a href="https://www.opm.gov/policy-data-oversight/pay-leave/salaries-wages/2026/general-schedule/" target="_blank" rel="noopener noreferrer">Verify OPM salary tables ↗</a>}
    <p>These entries stay here and are left out of your checklist.</p>
    <button className="btn secondary" onClick={()=>set({})}>Clear estimate</button>
  </details>
}
