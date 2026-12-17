'use client'

import Disclosure from './Disclosure'
import {support} from '../lib/support.mjs'

import {useState} from 'react'
import {DownloadPlan,PlanExit,planText} from './PlanActions'
import {ArrowUpRight,ChevronDown,Printer} from 'lucide-react'
import type {Family} from './federal'
import {OutcomeArt,guidanceLabel} from './FederalExamples'

// Only explicitly added tasks live in the directory. Do not retain search text,
// optional answers or role, even in a printed plan.
export type Task={
  family:Pick<Family,'id'|'name'|'authority'|'priority'|'routes'|'warning'>,
  routeId?:string,asOf:string,text:string,url:string,phone?:string,link?:string,
  prepare?:string,timing?:string,checked?:boolean,prepared?:boolean,preferred?:boolean,example?:{id:string,title:string}
}
export type PlanControls={items:Task[],save:(task:Task)=>void}
export const taskKey=(task:Task)=>task.family.id+'-'+(task.example?.id??task.routeId??'general')
export function addTask(items:Task[],task:Task){
  const index=items.findIndex(i=>taskKey(i)===taskKey(task))
  return index<0?[...items,task]:items.map((item,i)=>i===index?task:item)
}

function priority({family:f,checked}:Task){
  if(checked)return 4
  if(f.priority==='Immediate')return 0
  if(f.warning)return 1
  return f.priority==='Time-sensitive'?2:3
}

function Preparation({text,marked,toggle}:{text:string,marked:boolean,toggle:()=>void}){
  const [open,setOpen]=useState(false)
  return <div className="planPreparation">
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>
      {marked?'Prepared':'What to prepare'} <ChevronDown size={17} aria-hidden/>
    </button>
    <div hidden={!open} className="preparationList">
      <p>Prepare privately. Nothing needs to be uploaded.</p>
      <label><input type="checkbox" autoComplete="off" checked={marked} onChange={toggle}/>{text}</label>
    </div>
  </div>
}

export default function ActionPlan({items,update,done}:{
  items:Task[],update:(tasks:Task[])=>void,done:()=>void
}){
  const housing=items.filter(t=>['H02','H11'].includes(t.family.id)&&t.phone==='877-424-3838'&&!t.checked)
  const combined=housing.length>1
  const ordered=[...items].sort((a,b)=>priority(a)-priority(b)||Number(!!b.preferred)-Number(!!a.preferred))
  return <section className="wrap federal visitPlan">
    <PlanExit/>
    <h2 tabIndex={-1} id="my-steps" onFocus={event=>{
      const title=event.currentTarget
      requestAnimationFrame(()=>{if(document.activeElement===title)title.scrollIntoView({block:'start'})})
    }}>My next steps</h2>
    <p role="status">{items.filter(i=>i.checked).length} of {items.length} done.{items.some(i=>!i.checked&&i.family.priority==='Immediate')?' Urgent steps come first.':''}</p>
    <p className="federalFine">Confirm with the agency. Leaving or reloading clears this plan. Print or download a copy before you leave. Keep it private on shared devices.</p>
    {combined&&<aside className="housingPlanCall">
      <strong>One call for both housing needs</strong>
      <a href="tel:8774243838">Call VA now · 877-424-3838</a>
    </aside>}
    {ordered.map(item=>{
      const {family:f,routeId,asOf,url,checked,prepare,timing}=item
      const route=f.routes.find(r=>r.id===routeId)
      const shared=combined&&housing.includes(item)
      const ask=planText(item,combined)
      return <article className="stepPlan" key={taskKey(item)} data-task={taskKey(item)}>
        <p className="eyebrow">{checked?'Completed':f.priority==='Immediate'?'Act now':f.warning?'Verify first':timing?'Check timing':'Next step'}</p>
        <OutcomeArt id={f.id}/>
        <h3>{shared&&f.id==='H02'?'Find shelter tonight':shared&&f.id==='H11'?'Stay in my home':item.example?.title??f.name}</h3>
        {item.example&&<p>{f.name}</p>}
        {!support(f.id)&&<Disclosure id={f.id} route={routeId}/>}
        {support(f.id)&&<p className="federalFine">{support(f.id).label}. {support(f.id).note}</p>}
        {route&&<strong>{route.name}</strong>}
        {f.warning&&<p className="verifyFirst">Confirm with the agency. {f.warning}</p>}
        <label><input type="checkbox" autoComplete="off" checked={!!checked} onChange={()=>
          update(items.map(t=>t===item?{...t,checked:!checked}:t))}/>{ask}</label>
        {!shared&&item.phone&&<a className="planCall" href={'tel:'+item.phone.replace(/-/g,'')}>Call {item.phone}</a>}
        {timing&&<p className="planTiming">{timing}</p>}
        {prepare&&<Preparation text={prepare} marked={!!item.prepared} toggle={()=>update(items.map(t=>t===item?{...t,prepared:!t.prepared}:t))}/>}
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
      <DownloadPlan ordered={ordered} sharedHousing={combined}/>
      <button onClick={done}>Keep exploring</button>
      <button onClick={()=>{update([]);done()}}>Clear plan</button>
    </div>
  </section>
}
