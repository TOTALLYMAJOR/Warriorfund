'use client'
import {landOn} from './landing'

import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import dynamic from 'next/dynamic'
import {isSlug,topics} from '../lib/benefitsData'
import {ArrowRight,Calculator,X} from 'lucide-react'
import {categories,labels,overlap,saveEstimate} from '../lib/summary.mjs'
import useLocalDay from './useLocalDay'
import type {Match} from './federal'
import styles from './summary.module.css'

type Row={id:string,cents:number,day:string}
type Filters={
  query:string,category?:string,audience?:string,trail?:Match[],
  browse?:{need:string,held:boolean},
  finder?:{finding:boolean,need:string,guardedOnly:boolean,goal:string,moreResults:boolean,shown:number,pointer:string}
}
type ReturnPoint=Filters&{path:string,y:number,focus:string,expanded:string[]}
type Visit={day:string,rows:Row[],show:()=>void,save:(id:string,cents:number)=>void,previous?:ReturnPoint,remember:(point:ReturnPoint)=>void}
const Context=createContext<Visit|null>(null)

// One return point for this visit. Never put filters, plans or form fields in history.
export function useResults(){
  const visit=useContext(Context)
  function openTool(event:React.MouseEvent,filters:Filters,focus:string,y=window.scrollY){
    if(!visit||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    const link=event.target instanceof Element?event.target.closest('a'):null
    if(!link||link.target||link.origin!==location.origin||link.search||!isSlug(toolName(link.pathname)))return
    event.preventDefault()
    // pushState updates the URL before React replaces the directory. Ignore
    // a second activation of the old link without letting the browser follow it.
    if(isSlug(toolName(location.pathname)))return
    const expanded=Array.from(document.querySelectorAll<HTMLDetailsElement>('#browse-list details[open]'),row=>row.id)
    visit.remember({...filters,path:location.pathname,y,focus,expanded})
    move(link.pathname+link.hash)
  }
  return {previous:visit?.previous,day:visit?.day??'',openTool}
}
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
const names:Record<string,string[]>=labels
const toolName=(path:string)=>path.startsWith('/tools/')?path.slice(7):''
const active=(path:string)=>path==='/'||path==='/tools'||isSlug(toolName(path))
const loading=()=> <p role="status" className="wrap">Opening the guide…</p>
const Directory=dynamic(()=>import('./Directory'),{loading})
const Tool=dynamic(()=>import('./tools/[slug]/Tool'),{loading})

// The read-only LAN gateway strips Next router headers. Only change the
// public path here. Never send a saved amount to the server or history.
function move(href:string){
  window.history.pushState(null,'',href)
}

export function SaveEstimate({id,cents}:{id:string,cents?:number}){
  const visit=useContext(Context)
  if(!visit||cents===undefined||!Number.isSafeInteger(cents)||cents<0)return null
  const current=visit.rows.find(row=>row.id===id)
  const same=current?.cents===cents
  return <div className={styles.save}>
    <button type="button" className="btn" onClick={()=>{
      if(!same)visit.save(id,cents)
      visit.show()
    }}>{same?'View my estimates':current?'Replace saved estimate':'Add to my estimates'} <ArrowRight size={16} aria-hidden/></button>
    <small>{current&&!same?'Your previous amount stays until you replace or remove it.':'Only this amount and benefit are kept for this visit.'}</small>
  </div>
}

export default function VisitEstimates({children}:{children:ReactNode}){
  const [saved,set]=useState<Row[]>([])
  const [previous,remember]=useState<ReturnPoint>()
  const [hasPlan,checkPlan]=useState(false)
  const day=useLocalDay()
  const path=usePathname()
  const [initial]=useState(path)
  const slug=toolName(path)
  const switched=useRef(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const title=useRef<HTMLHeadingElement>(null)
  const rows=saved.filter(r=>r.day===day).reverse()
  const notes=overlap(rows)
  const groups=categories.map(([category,ids])=>({
    category,items:rows.filter(r=>ids.split(' ').includes(r.id))
  })).filter(g=>g.items.length).sort((a,b)=>rows.indexOf(a.items[0])-rows.indexOf(b.items[0]))
  const show=()=>{
    checkPlan(!!document.getElementById('my-steps'))
    dialog.current?.showModal()
    if(dialog.current)dialog.current.scrollTop=0
    title.current?.focus()
  }
  function save(id:string,cents:number){
    const now=new Date()
    if(day!==[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'))return
    set(previous=>saveEstimate(previous,id,cents,day))
  }
  useEffect(()=>{
    if(!active(path)){set([]);remember(undefined)}
    dialog.current?.close()
    if(!active(path)||(!switched.current&&initial===path))return
    switched.current=true
    document.title=(isSlug(slug)?topics[slug][0]:path==='/'?'Veterans Benefits Guide':'All free tools')+' | Warriorfund'
    const content=document.getElementById('content')!
    function focus(){
      if(previous?.path===path){
        if(!content.querySelector('.directory'))return false
        for(const id of previous.expanded){
          const row=document.getElementById(id)
          if(row instanceof HTMLDetailsElement)row.open=true
        }
        // An open guide manages its own heading focus and scroll in Trail.
        if(previous.trail?.length&&content.querySelector('.federalDetail')){
          remember(undefined)
          return true
        }
        const target=document.getElementById(previous.focus)??content.querySelector<HTMLElement>('#results')
        landOn(target,{preventScroll:true})
        window.scrollTo(0,previous.y)
        const box=target?.getBoundingClientRect()
        if(box&&(box.top<0||box.bottom>window.innerHeight))target?.scrollIntoView({block:'center'})
        remember(undefined)
        return true
      }
      if(!slug&&previous)remember(undefined)
      const guide=['#housing-guide','#vehicle-guide'].includes(location.hash)
      const target=content.querySelector<HTMLElement>(guide?location.hash.replace('-guide','-question'):'h1')
      if(!target)return false
      target.tabIndex=-1
      landOn(target,{preventScroll:true})
      if(guide)target.scrollIntoView({block:'start'})
      else window.scrollTo(0,0)
      return true
    }
    if(focus())return
    const observer=new MutationObserver(()=>{if(focus())observer.disconnect()})
    observer.observe(content,{subtree:true,childList:true})
    return ()=>observer.disconnect()
  },[path,initial,slug])
  useEffect(()=>{
    if(!saved.length&&!previous)return
    function clear(){
      remember(undefined)
      set([])
      dialog.current?.close()
    }
    // Keep the comparison in memory within discovery and tools only.
    // The checklist's existing capture-phase exit prompt takes priority.
    function navigate(e:MouseEvent){
      if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
      const link=e.target instanceof Element?e.target.closest('a'):null
      if(!link||link.target||link.hasAttribute('download')||link.origin!==location.origin||
         !active(link.pathname)||link.pathname===location.pathname||link.search)return
      const keepResults=isSlug(toolName(link.pathname))||link.hasAttribute('data-return-results')
      if(!saved.length&&!keepResults)return
      e.preventDefault()
      if(!keepResults)remember(undefined)
      move(link.pathname+link.hash)
    }
    const midnight=new Date()
    midnight.setHours(24,0,0,0)
    const timer=setTimeout(clear,midnight.getTime()-Date.now())
    window.addEventListener('pagehide',clear)
    document.addEventListener('click',navigate)
    return ()=>{
      clearTimeout(timer)
      window.removeEventListener('pagehide',clear)
      document.removeEventListener('click',navigate)
    }
  },[saved,previous])
  const focusTitle=()=>requestAnimationFrame(()=>title.current?.focus())
  if(!active(path))return children
  const housing=path==='/tools/housing'
  const destination=housing?'/':'/tools/housing#housing-guide'
  return <Context.Provider value={active(path)&&day?{day,rows,save,show,previous,remember}:null}>
    {active(path)&&rows.length>0&&<div className={styles.bar}>
      <button type="button" onClick={show}><Calculator size={18} aria-hidden/>My estimates ({rows.length}) <ArrowRight size={16} aria-hidden/></button>
    </div>}
    {path===initial?children:isSlug(slug)?<Tool key={slug} slug={slug}/>:<Directory key={path} home={path==='/'}/>}
    <dialog ref={dialog} className={styles.sheet} aria-labelledby="estimate-title">
      <div className={styles.top}>
        <h2 ref={title} tabIndex={-1} id="estimate-title">My estimates</h2>
        <button aria-label="Close estimates" onClick={()=>dialog.current?.close()}><X aria-hidden size={21}/></button>
      </div>
      {rows.length?<>
        <p>Compare separately. Amounts can overlap or go to different people.</p>
        {notes.length>0&&<details key={rows.map(r=>r.id).join('-')} className={styles.warning} open={notes.length===1}>
          <summary>Check before combining ({notes.length})</summary>
          {notes.map(note=><p key={note}>{note}</p>)}
        </details>}
        {groups.map(({category,items})=>{
          return <section key={category} aria-label={category}>
            <h3>{category}</h3>
            {items.map(({id,cents})=><div key={id} className={styles.line} data-estimate={id}>
              <div><strong>{names[id][0]}</strong><small>{names[id][1]}</small></div>
              <b>{money.format(cents/100)}</b>
              <button aria-label={'Remove '+names[id][0]} onClick={()=>{
                set(prev=>prev.filter(row=>row.id!==id))
                focusTitle()
              }}><X aria-hidden size={17}/></button>
            </div>)}
          </section>
        })}
        <p>One saved estimate per benefit. The agency confirms actual payments. Reloading, leaving discovery or reaching midnight clears this list. It stays out of your checklist.</p>
        <button className={styles.clear} onClick={()=>{set([]);focusTitle()}}>Clear all estimates</button>
      </>:<p>No estimates saved. Choose an amount in a calculator to compare it here.</p>}
      <div className={styles.actions}>
        <button className="btn" onClick={()=>dialog.current?.close()}>Continue exploring</button>
        {rows.length>0&&hasPlan&&<details>
          <summary>{housing?'Find more benefits':'Check housing grants'}</summary>
          <p>Continuing keeps your estimates and clears your separate checklist. Save a copy of the checklist first if you need it.</p>
          <button className="btn secondary" onClick={()=>{
            dialog.current?.close()
            move(destination)
          }}>{housing?'Leave checklist and find benefits':'Leave checklist and go to housing'}</button>
        </details>}
        {rows.length>0&&!hasPlan&&<button className="btn secondary" onClick={()=>{
          dialog.current?.close()
          move(destination)
        }}>{path==='/tools/housing'?'Find more benefits':'Check housing grants'}</button>}
      </div>
    </dialog>
  </Context.Provider>
}
