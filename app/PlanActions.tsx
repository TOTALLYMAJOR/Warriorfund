'use client'
import {landOn} from './landing'

import useLocalDay from './useLocalDay'
import {applies,published} from '../lib/financial.mjs'
import {support} from '../lib/support.mjs'

import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Download,X} from 'lucide-react'
import type {Task} from './ActionPlan'

// Keep the same two questions and single phone number on screen and in the file.
export function planText(task:Task,combined:boolean){
  if(!combined||task.checked||task.phone!=='877-424-3838')return task.text
  if(task.family.id==='H02')return 'Ask about outreach or a place to stay tonight.'
  if(task.family.id==='H11')return 'Ask for a local rent support screening, even if you are staying with others or missing documents.'
  return task.text
}

// Only deliberate steps from the reviewed catalog. Never copy a search, role or screen answer.
export function DownloadPlan({ordered,sharedHousing}:{ordered:Task[],sharedHousing:boolean}){
  const [failed,setFailed]=useState(false)
  const day=useLocalDay()
  function download(){
    const lines=['Warriorfund · My next steps','Private copy · Check dates and eligibility with each agency.',
      'This checklist is not a submitted application.','']
    if(sharedHousing)lines.push('One call for shelter and rent help · 877-424-3838','')
    for(const [i,t] of ordered.entries()){
      const f=t.family
      const route=f.routes.find(r=>r.id===t.routeId)
      lines.push((i+1)+'. '+(t.example?.title??f.name))
      if(t.example)lines.push(f.name)
      if(route)lines.push(route.name)
      const row=applies(f.id,t.routeId)?published(f.id,day,{route:t.routeId??''}):undefined
      if(row)lines.push(row.kind+' · '+row.text,row.note,row.source)
      const value=support(f.id)
      if(value)lines.push(value.label+'. '+value.note)
      if(f.priority==='Immediate')lines.push('Act now')
      if(f.warning)lines.push('Confirm with the agency. '+f.warning)
      if(t.timing)lines.push('Check timing. '+t.timing)
      lines.push((t.checked?'[x] ':'[ ] ')+planText(t,sharedHousing))
      if(t.prepare)lines.push((t.prepared?'[x] ':'[ ] ')+'Prepare privately. '+t.prepare)
      if(t.phone&&!(sharedHousing&&t.phone==='877-424-3838'&&!t.checked))lines.push('Call '+t.phone)
      lines.push(f.authority+' · '+(t.routeId??f.id)+' · Reviewed '+t.asOf,t.url,'')
    }
    try{
      const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}))
      try{
        const a=document.createElement('a')
        a.href=url
        a.download='my-next-steps.txt'
        a.click()
        setFailed(false)
      }finally{setTimeout(()=>URL.revokeObjectURL(url),30000)}
    }catch{setFailed(true)}
  }
  return <>
    <button className="btn secondary" onClick={download}><Download aria-hidden size={17}/>Download my plan</button>
    {failed&&<p role="alert">Couldn’t create the file. Use Print my plan to save a PDF instead.</p>}
  </>
}

// A fresh tab keeps the private directory alive without putting the plan in storage.
export function PlanExit(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [target,setTarget]=useState('')
  useEffect(()=>{
    function offer(event:MouseEvent){
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
      const link=event.target instanceof Element?event.target.closest('a'):null
      const box=dialog.current
      if(!box||!link||link.hasAttribute('download')||link.target||box.contains(link))return
      if(!['https:','http:'].includes(link.protocol)||link.getAttribute('href')?.startsWith('#'))return
      event.preventDefault()
      event.stopPropagation()
      setTarget(link.href)
      box.showModal()
    }
    document.addEventListener('click',offer,true)
    return ()=>document.removeEventListener('click',offer,true)
  },[])
  return <dialog ref={dialog} aria-labelledby="keep-plan" className="visitDialog">
    <div className="visitTitle">
      <h2 id="keep-plan">Keep your plan open?</h2>
      <button onClick={()=>dialog.current?.close()} aria-label="Stay on this page"><X aria-hidden/></button>
    </div>
    <p>Leaving this page clears your steps. Open the link in a new tab to return to your plan here.</p>
    <div className="exitActions">
      <a className="btn" target="_blank" rel="noopener noreferrer" href={target} onClick={()=>dialog.current?.close()}>Open in a new tab <ArrowUpRight size={16} aria-hidden/></a>
      <button onClick={()=>{dialog.current?.close();landOn(document.getElementById('my-steps'))}}>Review my plan first</button>
      <a href={target}>Leave and clear my plan</a>
    </div>
  </dialog>
}
