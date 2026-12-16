'use client'

import {useState} from 'react'
import {ArrowRight,ArrowUpRight,Check} from 'lucide-react'
import {examples} from '../lib/federal-examples.mjs'
import type {PlanControls} from './ActionPlan'
import type {Family,Match} from './federal'

const outcomes:Record<string,{title:string,src:string,hint:string,source:string}>={
  M57:{title:'Take a break',src:'/respite.webp',hint:'Respite care',source:'VA respite care'},
  M66:{title:'Get help with ongoing care',src:'/ongoing-care.webp',hint:'Caregiver assistance',source:'VA caregiver support'},
  C07:{title:'Protect time off work',src:'/work-leave.webp',hint:'Military caregiver leave',source:'DOL leave rules'}
}

export const guidanceLabel=(id:string)=>outcomes[id]?.source??'Official guidance'

// Load the same three small assets on both entry pages regardless of role or selection.
export function OutcomeAssets(){
  return <div hidden>{Object.values(outcomes).map(o=>
    <img key={o.src} src={o.src} fetchPriority="low" alt=""/>
  )}</div>
}

export function OutcomeArt({id}:{id:string}){
  const [failed,fail]=useState(false)
  const item=outcomes[id]
  return item&&!failed?<img className="outcomeArt" src={item.src} alt="" width="128" height="128"
    onError={()=>fail(true)}/>:null
}

export function Examples({show}:{show:(label:string)=>void}){
  return <details className="exampleLinks">
    <summary>Try a real program example</summary>
    {examples.map(item=><button key={item.id} onClick={()=>show(item.label)}>
      {item.label}<ArrowRight size={16} aria-hidden/>
    </button>)}
  </details>
}

export function OutcomeChoices({matches,select,plan}:{
  matches:Match[],select:(match:Match)=>void,plan:PlanControls
}){
  return <section className="outcomeOptions" aria-label="Caregiver choices">
    <p>Choose what would help today. You can add more than one step.</p>
    <div className="outcomeChoices">
      {matches.map(m=>{
        const item=outcomes[m.id]
        const saved=plan.items.some(t=>t.family.id===m.id)
        return <button key={m.id} data-program={m.id} onClick={()=>select(m)}>
          <OutcomeArt id={m.id}/>
          <strong>{item.title}</strong>
          <span>{item.hint}</span>
          {saved?<span className="outcomeSaved"><Check size={16} aria-hidden/>In plan</span>:<ArrowRight size={18} aria-hidden/>}
        </button>
      })}
    </div>
    {!!plan.items.length&&<button className="btn outcomePlan" onClick={()=>document.getElementById('my-steps')?.focus()}>
      View my plan ({plan.items.length}) <ArrowRight size={18} aria-hidden/>
    </button>}
  </section>
}

export function CaseStep({item,family,plan,asOf}:{
  item:typeof examples[number],family:Family,plan:PlanControls,asOf:string
}){
  const {title,step,url,id}=item
  const added=plan.items.some(t=>t.example?.id===id)
  return <article className="personalStep caseStep" data-example={id}>
    <p className="eyebrow">Question for VA</p>
    <h3>{title}</h3>
    <p>{item.note}</p>
    <strong>{step}</strong>
    <div className="actions">
      <a href={url} target="_blank" rel="noopener noreferrer">Official guidance <ArrowUpRight size={16} aria-hidden/>
        <span className="sr-only"> (opens in a new tab)</span></a>
      <button className="btn secondary" onClick={()=>added?document.getElementById('my-steps')?.focus():
        plan.save({family,asOf,text:step,url,example:{id,title}})}>
        {added?'View my plan':'Add this question'}
      </button>
    </div>
    <p className="federalFine">Reviewed {asOf} · Confirm directly before you act.</p>
  </article>
}
