'use client'

import {useEffect,useState} from 'react'
import {ArrowLeft,ArrowUpRight,Info,Printer} from 'lucide-react'
import {stepFor} from '../lib/federal-step.mjs'
import {taskKey,type PlanControls} from './ActionPlan'
import {OutcomeArt,guidanceLabel} from './FederalExamples'
import type {Family,Guidance,Match} from './federal'

function Official({url,label}:{url:string,label:string}){
  return <a href={url} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={16} aria-hidden/>
    <span className="sr-only"> (opens in a new tab)</span></a>
}

export function Contact({family}:{family:Family}){
  return <div className="urgentContact">
    <strong>{family.unsure}</strong>
    <div className="actions">
      {['M08','M15','M16','M17'].includes(family.id)&&<a href="tel:911">Emergency · 911</a>}
      {['M15','M16','M17'].includes(family.id)&&<>
        <a href="tel:988">Call 988, press 1</a><a href="sms:838255">Text 838255</a>
      </>}
      {['H02','H03','H11'].includes(family.id)&&<a href="tel:8774243838">Call 877-424-3838</a>}
      <Official url={family.url} label={guidanceLabel(family.id)}/>
      <p className="printSource">{family.url}</p>
    </div>
  </div>
}

export function Warning({family}:{family:Family}){
  return family.warning?<span className="verifyFirst"><Info size={17} aria-hidden/>
    <span><strong>Confirm with the agency.</strong> {family.warning}</span></span>:null
}

const sections=[
  ['value','What it provides'],['documents','What to prepare'],['timing','When to act'],
  ['interaction','Other benefits to check'],['review','If something goes wrong']
] as const

function Plan({items,task,plan}:{items:string[],task:PlanControls['items'][number],plan:PlanControls}){
  const saved=plan.items.find(t=>taskKey(t)===taskKey(task))
  const current=saved?.text===task.text&&saved?.url===task.url
  return <section className="stepPlan" aria-label="My next steps">
    <h3>My next steps</h3>
    {items.map(item=><label key={item}><input type="checkbox" autoComplete="off"/>{item}</label>)}
    <p>Keep this step while you explore. Your plan clears on reload or leaving this page.</p>
    {current&&<span className="savedStep" role="status">In your plan</span>}
    <div className="actions">
      {current?<button className="btn" onClick={()=>document.getElementById('my-steps')?.focus()}>View my plan ({plan.items.length})</button>:
        <button className="btn" onClick={()=>plan.save(task)}>{saved?'Update my plan':'Add to my plan'}</button>}
      <button onClick={()=>window.print()}><Printer size={17} aria-hidden/> Print this step</button>
    </div>
  </section>
}

const responses=[['yes','Yes'],['no','No'],['unsure','Not sure'],['skip','Skip']]
export default function FederalDetail({family,match,asOf,back,plan,preferred}:{
  family:Family,match:Match,asOf:string,back:()=>void,plan:PlanControls,preferred:boolean
}){
  const [detail,setDetail]=useState<Guidance>()
  const [failed,setFailed]=useState(false)
  const [attempt,retry]=useState(0)
  const [choice,answer]=useState('')
  const [routeId,pick]=useState(match.routeId??'')
  const immediate=family.priority==='Immediate'
  const multiple=family.routes.length>1
  const canGuide=!immediate&&!family.warning
  useEffect(()=>{
    let current=true
    // One shared chunk, independent of the visitor's selection.
    import('../lib/federal-guidance.generated.json').then(({default:all})=>{
      const records:Record<string,Guidance>=all
      if(current)setDetail(records[family.id])
    }).catch(()=>{if(current)setFailed(true)})
    return ()=>{current=false}
  },[family.id,attempt])

  const route=detail?.routes.find(r=>r.id===(multiple?routeId:family.id))
  const step=stepFor(family,detail,choice,routeId||undefined)
  const specific=choice==='yes'&&!!route?.action&&canGuide
  const primary=!multiple||routeId===family.id
  const prepare=primary?detail?.documents:undefined
  const timing=family.priority==='Time-sensitive'&&!family.warning?
    (primary&&detail?.timing)||(routeId==='M67'?
      'Ask the caregiver team when the primary designation takes effect and when the first stipend could start.':
      'Ask the agency which date starts the clock and when to submit any documents.'):undefined
  const phone=['H02','H03','H11'].includes(family.id)?'877-424-3838':
    family.id==='B01'&&(!routeId||routeId==='B01')?'800-535-1117':undefined
  const task={family,asOf,phone,text:step.text,url:step.url,routeId:specific&&multiple?routeId:undefined,prepare,timing,preferred}
  return <article className="federalDetail" data-family={family.id}>
    <button className="backResults" onClick={back}><ArrowLeft size={17} aria-hidden/> Back to results</button>
    <div className="detailArt"><OutcomeArt id={family.id}/></div>
    <p className="eyebrow">{family.authority} · {family.id}</p>
    <h2 tabIndex={-1}>{family.name}</h2>
    {immediate&&<Contact family={family}/>}
    <Warning family={family}/>
    <p className="whyMatch">{family.warning?'Program':'Why this appeared'} · {family.warning&&match.routeId?family.category:match.reason}</p>
    {!immediate&&<div className="personalStep" role="status">
      <strong>{family.warning?'What to ask about':specific?'Next step for this option':'Where to start'}</strong>
      <p>{step.text}</p>
      {phone&&<a href={'tel:'+phone.replace(/-/g,'')}>Call {phone}</a>}
      <Official label={guidanceLabel(family.id)} url={step.url}/>
      <p className="printSource">{step.url}</p>
    </div>}
    {timing&&<p className="timingNote"><strong>Check timing. </strong>{timing}</p>}
    <p className="federalFine">Reviewed {asOf}. Only the agency can confirm eligibility, deadlines and availability.</p>
    {failed?<div role="alert">More details didn’t load. Use the official guidance above or <button onClick={()=>{
      setFailed(false)
      retry(attempt+1)
    }}>try again</button>.</div>:!detail?<p role="status">Loading program details…</p>:<>
      {multiple&&<label className="federalSelect">
        {canGuide?'Which situation fits best?':'Other options to verify'}
        <select value={routeId} onChange={e=>{pick(e.target.value);answer('')}}>
          <option value="">Show general guidance</option>
          {family.routes.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}
        </select>
      </label>}
      {route&&multiple&&route.url!==step.url&&<div className="routeNote">
        <Official url={route.url} label="Guidance for this option"/>
      </div>}
      {route?.screen&&<div className="routeNote"><strong>Who it may help</strong><p>{route.screen}</p></div>}
      {canGuide&&route&&route.action!==family.unsure&&<fieldset className="federalQuestion">
        <legend>{multiple?'Would you like the next step for this option?':family.question}</legend>
        <p>This changes the step above. You can skip it and keep all your options.</p>
        <div className="actions">{responses.map(([key,label])=>
          <button key={key} aria-pressed={choice===key} onClick={()=>answer(key)}>{label}</button>
        )}</div>
        {choice&&<p role="status">{specific?step.text:'You can still ask the agency or explore other options.'}</p>}
      </fieldset>}
      <Plan key={routeId+choice} task={task} plan={plan} items={[step.text,...(family.warning?[family.warning]:
        prepare?[prepare]:[])]}/>
      {!family.warning&&<div className="federalSections">
        {multiple&&<p>Program examples may cover different applicants. Check the rules for your own situation.</p>}
        {sections.map(([key,title])=>detail[key]&&!(timing&&primary&&key==='timing')&&<details key={key}>
          <summary>{title}</summary><p>{detail[key]}</p>
        </details>)}
      </div>}
      <details className="federalSources">
        <summary>Federal sources · {asOf}</summary>
        {detail.sources.map(s=><Official key={s.url} url={s.url} label={s.title}/>)}
      </details>
    </>}
  </article>
}
