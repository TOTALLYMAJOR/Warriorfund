'use client'
import {landOn} from './landing'

import Disclosure from './Disclosure'
import ProgramHelp from './ProgramHelp'
import SuggestedStep from './SuggestedStep'
import Monthly from './Monthly'
import {support} from '../lib/support.mjs'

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

export function Contact({family,selected=false}:{family:Family,selected?:boolean}){
  return <div className="urgentContact">
    <strong>{family.unsure}</strong>
    <div className="actions">
      {['M08','M15','M16','M17'].includes(family.id)&&<a href="tel:911">Emergency · 911</a>}
      {['M15','M16','M17'].includes(family.id)&&<>
        <a href="tel:988">Call 988, press 1</a><a href="sms:838255">Text 838255</a>
      </>}
      {['H02','H03','H11'].includes(family.id)&&<SuggestedStep active={selected&&!family.warning}>
        <a href="tel:8774243838">Call 877-424-3838</a>
      </SuggestedStep>}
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

function Plan({task,plan}:{task:PlanControls['items'][number],plan:PlanControls}){
  const [draft,setDraft]=useState(task)
  const saved=plan.items.find(t=>taskKey(t)===taskKey(task))
  const current=saved?.text===task.text&&saved?.url===task.url
  const value=current?saved:draft
  function mark(field:'checked'|'prepared'){
    const changed={...value,[field]:!value[field]}
    if(current)plan.save(changed)
    else setDraft(changed)
  }
  return <section className="stepPlan">
    <h3>Checklist for this program</h3>
    <label><input type="checkbox" autoComplete="off" checked={!!value.checked} onChange={()=>mark('checked')}/>{task.text}</label>
    {task.prepare&&!task.family.warning&&<label><input type="checkbox" autoComplete="off" checked={!!value.prepared} onChange={()=>mark('prepared')}/>{task.prepare}</label>}
    <p>{current?'Changes also appear in your plan.':'Add this step to keep your checks while you explore.'} Leaving or reloading clears the plan.</p>
    {current&&<span className="savedStep" role="status">In your plan</span>}
    <div className="actions">
      {current?<button className="btn" onClick={()=>landOn(document.getElementById('my-steps'))}>View my plan ({plan.items.length})</button>:
        <button className="btn" onClick={()=>plan.save(value)}>{saved?'Update my plan':'Add to my plan'}</button>}
      <button onClick={()=>window.print()}><Printer size={17} aria-hidden/> Print this step</button>
    </div>
  </section>
}

const responses=[['yes','Yes'],['no','No'],['unsure','Not sure'],['skip','Skip']]
export default function FederalDetail({family,match,asOf,back,plan,preferred,related,compare,returnTo,previous,onTool}:{
  onTool?:React.MouseEventHandler<HTMLAnchorElement>
  family:Family,match:Match,asOf:string,back:()=>void,plan:PlanControls,preferred:boolean,
  related:{program:Family,reason:string}[],compare:(other:Family,routeId:string,choice:string,reason:string)=>void,returnTo?:()=>void,previous?:{routeId:string,choice:string}
}){
  const [detail,setDetail]=useState<Guidance>()
  const [failed,setFailed]=useState(false)
  const [attempt,retry]=useState(0)
  const [choice,answer]=useState(previous?.choice??'')
  const [offset,setOffset]=useState(0)
  function pageTo(start:number){
    setOffset(start)
    requestAnimationFrame(()=>landOn(document.querySelector<HTMLButtonElement>('[data-related]')))
  }
  const [routeId,pick]=useState(previous?.routeId??match.routeId??'')
  const immediate=family.priority==='Immediate'
  const value=support(family.id)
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
  const guidance=stepFor(family,detail,choice,routeId||undefined)
  // A relationship can narrow the question. Only the visitor can choose an action.
  const check:Record<string,string>={
    M69:'Ask CHAMPVA to check spouse or child coverage against the veteran’s disability decision and any TRICARE eligibility.',
    M70:'Ask CHAMPVA which survivor rules apply and what proof of relationship you need.',
    P12:'Ask VA to check surviving spouse compensation. Have your marriage record and the death certificate handy if available.',
    P14:'Ask VA which child and school records are needed for survivor compensation.',
    P15:'Ask VA about survivor compensation for parents and what income and relationship records to gather.',
    E06:'Ask VA education services to check Chapter 35 for a spouse or child before choosing a school or training program.'
  }
  const prompt=check[multiple?routeId:family.id]
  const step=prompt&&!choice&&!family.warning?{...guidance,text:prompt}:guidance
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
    {returnTo&&<button className="backResults" onClick={returnTo}><ArrowLeft size={17} aria-hidden/> Back to previous program</button>}
    <button className="backResults" onClick={back}><ArrowLeft size={17} aria-hidden/> Back to results</button>
    <div className="detailArt"><OutcomeArt id={family.id}/></div>
    <p className="eyebrow">{family.authority} · {family.id}</p>
    <h2 tabIndex={-1}>{family.name}</h2>
    {!family.warning&&<Disclosure id={family.id} route={routeId} detail/>}
    {['H41','H42','H43','H46','H47'].includes(family.id)&&<a onClick={onTool} className="btn secondary print:hidden" href="/tools/housing#housing-guide">Explore housing options and estimates</a>}
    {immediate&&<Contact family={family} selected/>}
    <Warning family={family}/>
    {family.warning&&<Disclosure id={family.id}/>}
    <p className="whyMatch">{family.warning?'Program':'Why this appeared'} · {family.warning&&match.routeId?family.category:match.reason}</p>
    {!immediate&&<div className="personalStep" role="status">
      <strong>{family.warning?'What to ask about':specific?'Next step for this option':'Where to start'}</strong>
      <p>{step.text}</p>
      {phone&&<a href={'tel:'+phone.replace(/-/g,'')}>Call {phone}</a>}
      <SuggestedStep active={specific&&!phone}>
        <Official label={guidanceLabel(family.id)} url={step.url}/>
      </SuggestedStep>
      <p className="printSource">{step.url}</p>
    </div>}
    {family.warning&&<Disclosure id={family.id} detail noteOnly/>}
    {['V01','V03'].includes(family.id)&&<a onClick={onTool} className="btn secondary print:hidden" href="/tools/auto#vehicle-guide">Check vehicle and equipment estimates</a>}
    {value&&<p className="federalFine"><strong>{value.label}. </strong>{value.note}</p>}
    {canGuide&&<Monthly key={family.id+routeId} id={family.id} route={routeId}/>}
    {timing&&<p className="timingNote"><strong>Check timing. </strong>{timing}</p>}
    <ProgramHelp topic={family.id} name={family.name} url={family.url}
      context={[family.authority,family.question,family.unsure,detail?.value,detail?.documents].join(' ')}/>
    <p className="federalFine">Reviewed {asOf}. Only the agency can confirm eligibility, deadlines and availability.</p>
    {failed?<div role="alert">More details didn’t load. Use the official guidance above or <button onClick={()=>{
      setFailed(false)
      retry(attempt+1)
    }}>try again</button>.</div>:!detail?<p role="status">Loading program details…</p>:<>
      {multiple&&<label className="federalSelect">
        {canGuide?'Which situation fits best?':'Other options to verify'}
        <span className="questionHint">Choose a situation to see its own instructions, or keep general guidance.</span>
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
      <Plan key={[routeId,choice,plan.items.some(t=>taskKey(t)===taskKey(task))].join(':')} task={task} plan={plan}/>
      {!family.warning&&<div className="federalSections">
        {multiple&&<p>Program examples may cover different applicants. Check the rules for your own situation.</p>}
        {sections.map(([key,title])=>detail[key]&&!(timing&&primary&&key==='timing')&&<details key={key}>
          <summary>{title}</summary><p>{detail[key]}</p>
        </details>)}
      </div>}
      {!!related.length&&<details className="connections">
        <summary>Explore related benefits</summary>
        <p>These share a topic. Ask each agency if you can use them together.</p>
        <p role="status">{offset+1}–{Math.min(offset+3,related.length)} of {related.length}</p>
        {related.slice(offset,offset+3).map(({program:other,reason})=><button key={other.id} data-related={other.id} onClick={()=>compare(other,routeId,choice,reason)}>
          <span>{other.id==='M66'?'PCAFC · ':''}{other.name}<Disclosure id={other.id}/><small>{reason}{other.warning?' · Confirm with the agency':''}</small></span><ArrowUpRight size={17} aria-hidden/>
        </button>)}
        {related.length>3&&<div className="actions">
          <button disabled={!offset} onClick={()=>pageTo(offset-3)}>Previous benefits</button>
          <button disabled={offset+3>=related.length} onClick={()=>pageTo(offset+3)}>Next benefits</button>
        </div>}
      </details>}
      <details className="federalSources">
        <summary>Federal sources · {asOf}</summary>
        {detail.sources.map(s=><Official key={s.url} url={s.url} label={s.title}/>)}
      </details>
    </>}
  </article>
}
