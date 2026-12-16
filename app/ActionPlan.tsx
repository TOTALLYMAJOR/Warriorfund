'use client'

import {useState} from 'react'
import {ArrowUpRight,ChevronDown,Printer} from 'lucide-react'
import type {Family} from './federal'
import {OutcomeArt,guidanceLabel} from './FederalExamples'

// Only explicitly added tasks live in the directory. Do not retain search text,
// optional answers or role, even in a printed plan.
export type Task={
  family:Pick<Family,'id'|'name'|'authority'|'priority'|'routes'|'warning'>,
  routeId?:string,asOf:string,text:string,url:string,phone?:string,link?:string,
  prepare?:string,timing?:string,checked?:boolean,preferred?:boolean,example?:{id:string,title:string}
}
export type PlanControls={items:Task[],save:(task:Task)=>void}
export const taskKey=(task:Task)=>task.family.id+'-'+(task.example?.id??task.routeId??'general')
export function addTask(items:Task[],task:Task){
  return [...items.filter(i=>taskKey(i)!==taskKey(task)),task]
}

function priority({family:f,checked}:Task){
  if(checked)return 4
  if(f.priority==='Immediate')return 0
  if(f.warning)return 1
  return f.priority==='Time-sensitive'?2:3
}

function Preparation({text}:{text:string}){
  const [open,setOpen]=useState(false)
  return <div className="planPreparation">
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>
      What to prepare <ChevronDown size={17} aria-hidden/>
    </button>
    <p hidden={!open}><strong>Prepare privately. </strong>{text}</p>
  </div>
}

export default function ActionPlan({items,update,done}:{
  items:Task[],update:(tasks:Task[])=>void,done:()=>void
}){
  const housing=items.filter(t=>['H02','H11'].includes(t.family.id)&&t.phone==='877-424-3838'&&!t.checked)
  const combined=housing.length>1
  return <section className="wrap federal visitPlan">
    <h2 tabIndex={-1} id="my-steps">My next steps</h2>
    <p role="status">{items.filter(i=>i.checked).length} of {items.length} done.{items.some(i=>!i.checked&&i.family.priority==='Immediate')?' Urgent steps come first.':''}</p>
    <p className="federalFine">Confirm with the agency. Leaving or reloading clears this plan. Keep printed copies private.</p>
    {combined&&<aside className="housingPlanCall">
      <strong>One call for both housing needs</strong>
      <a href="tel:8774243838">Call VA now · 877-424-3838</a>
    </aside>}
    {[...items].sort((a,b)=>priority(a)-priority(b)||Number(!!b.preferred)-Number(!!a.preferred)).map(item=>{
      const {family:f,routeId,asOf,url,text,checked,prepare,timing}=item
      const route=f.routes.find(r=>r.id===routeId)
      const shared=combined&&housing.includes(item)
      const ask=shared&&f.id==='H02'?'Ask about outreach or a place to stay tonight.':
        shared&&f.id==='H11'?'Ask for a local rent support screening, even if you are staying with others or missing documents.':text
      return <article className="stepPlan" key={taskKey(item)} data-task={taskKey(item)}>
        <p className="eyebrow">{checked?'Completed':f.priority==='Immediate'?'Act now':f.warning?'Verify first':timing?'Check timing':'Next step'}</p>
        <OutcomeArt id={f.id}/>
        <h3>{shared&&f.id==='H02'?'Find shelter tonight':shared&&f.id==='H11'?'Stay in my home':item.example?.title??f.name}</h3>
        {item.example&&<p>{f.name}</p>}
        {route&&<strong>{route.name}</strong>}
        {f.warning&&<p className="verifyFirst">Confirm with the agency. {f.warning}</p>}
        <label><input type="checkbox" autoComplete="off" checked={!!checked} onChange={()=>
          update(items.map(t=>t===item?{...t,checked:!checked}:t))}/>{ask}</label>
        {!shared&&item.phone&&<a className="planCall" href={'tel:'+item.phone.replace(/-/g,'')}>Call {item.phone}</a>}
        {timing&&<p className="planTiming">{timing}</p>}
        {prepare&&<Preparation text={prepare}/>}
        <p>{f.authority} · {routeId??f.id} · Reviewed {asOf}</p>
        <div className="taskControls">
        <a href={url} target="_blank" rel="noopener noreferrer">{item.link??guidanceLabel(f.id)} <ArrowUpRight size={16} aria-hidden/>
          <span className="sr-only"> (opens in a new tab)</span></a>
        <p className="printSource">{url}</p>
        <button onClick={()=>{
          update(items.filter(t=>t!==item))
          if(items.length===1)done()
          else document.getElementById('my-steps')?.focus()
        }}>Remove<span className="sr-only"> {item.example?.title??f.name}</span></button>
        </div>
      </article>
    })}
    <div className="actions">
      <button className="btn" onClick={e=>{
        const plan=e.currentTarget.closest('section')!
        plan.classList.add('printingPlan')
        try{window.print()}finally{plan.classList.remove('printingPlan')}
      }}><Printer size={17} aria-hidden/>Print my plan</button>
      <button onClick={done}>Keep exploring</button>
      <button onClick={()=>{update([]);done()}}>Clear plan</button>
    </div>
  </section>
}
