'use client'
import {landOn} from './landing'

import Disclosure from './Disclosure'

import {useState} from 'react'
import {ArrowRight,ArrowUpRight,Check} from 'lucide-react'
import {examples} from '../lib/federal-examples.mjs'
import type {PlanControls} from './ActionPlan'
import type {Family} from './federal'

const outcomes:Record<string,{title:string,src:string,hint:string,source:string}>={
  M57:{title:'Take a break',src:'/respite.webp',hint:'Respite care',source:'VA respite care'},
  M66:{title:'Get help with ongoing care',src:'/ongoing-care.webp',hint:'Caregiver assistance',source:'VA caregiver support'},
  C07:{title:'Protect time off work',src:'/work-leave.webp',hint:'Military caregiver leave',source:'DOL leave rules'},
  H02:{title:'Find shelter tonight',src:'/shelter.webp',hint:'Emergency housing',source:'VA housing outreach'},
  H11:{title:'Stay in my home',src:'/rent.webp',hint:'Rent and housing support',source:'VA housing support'},
  H41:{title:'Adapt my home',src:'/adapt.webp',hint:'Accessibility grants',source:'VA housing grants'},
  B01:{title:'Arrange a burial',src:'/burial.webp',hint:'National cemetery',source:'VA burial scheduling'},
  P12:{title:'Check survivor pay',src:'/compensation.webp',hint:'DIC benefits',source:'VA survivor compensation'},
  P02:{title:'Check a pension',src:'/pension.webp',hint:'Help on a limited income',source:'VA Survivors Pension'},
  R01:{title:'Review a decision',src:'/decision.webp',hint:'Benefits or unsure',source:'VA representative search'},
  R14:{title:'Question a bill',src:'/bill.webp',hint:'Medical copay',source:'VA copay disputes'},
  R13:{title:'Check a debt',src:'/debt.webp',hint:'Benefit overpayment',source:'VA debt disputes'}
}

export const guidanceLabel=(id:string)=>outcomes[id]?.source??'Official guidance'

// Load the same assets on both entry pages regardless of role or selection.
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

export function OutcomeChoices({options,plan}:{
  options:{id:string,choice?:string,open:()=>void}[],plan:PlanControls
}){
  return <section className="outcomeOptions" aria-label="Choose a next step">
    <p>Choose what would help today. You can add more than one step.</p>
    <div className="outcomeChoices">
      {options.map(({id,choice,open})=>{
        const item=outcomes[id]
        const saved=plan.items.some(t=>t.family.id===id)
        return <button key={id} data-program={choice?undefined:id} data-choice={choice} onClick={open}>
          <OutcomeArt id={id}/>
          <strong>{item.title}</strong>
          <span>{item.hint}<Disclosure id={id}/></span>
          {saved?<span className="outcomeSaved"><Check size={16} aria-hidden/>In plan</span>:<ArrowRight size={18} aria-hidden/>}
        </button>
      })}
    </div>
    {!!plan.items.length&&<button className="btn outcomePlan" onClick={()=>landOn(document.getElementById('my-steps'))}>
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
    <Disclosure id={family.id}/>
    <p>{item.note}</p>
    <strong>{step}</strong>
    <div className="actions">
      <a href={url} target="_blank" rel="noopener noreferrer">Official guidance <ArrowUpRight size={16} aria-hidden/>
        <span className="sr-only"> (opens in a new tab)</span></a>
      <button className="btn secondary" onClick={()=>added?landOn(document.getElementById('my-steps')):
        plan.save({family,asOf,text:step,url,example:{id,title}})}>
        {added?'View my plan':'Add this question'}
      </button>
    </div>
    <p className="federalFine">Reviewed {asOf} · Confirm directly before you act.</p>
  </article>
}
