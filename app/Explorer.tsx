'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ArrowLeft,ArrowRight,MoveHorizontal,House,Van,ShieldCheck,Medal} from 'lucide-react'
import {bundles,previewLabels} from './FederalFinder'
import Landscape from './Landscape'
import type {createTerrain} from './terrain'
const icons=[House,Van,ShieldCheck,Medal]

type Renderer=ReturnType<typeof createTerrain>
export default function Explorer({topics}:{topics:string[][]}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [selected,select]=useState(0)
 const [interactive,setInteractive]=useState(false)
 const [ready,setReady]=useState(false)
 const [fallback,setFallback]=useState(false)
 const position=useRef(0)
 const animate=useRef<(stop:number,tilt?:number,scrub?:boolean)=>void>(()=>{})
 const drag=useRef<{x:number,from:number}|null>(null)
 useEffect(()=>{
   setInteractive(true)
   const el=canvas.current!
   const reduce=matchMedia('(prefers-reduced-motion: reduce)')
   let live=true,renderer:Renderer|undefined,frame=0,tilt=0,visible=true
   let goal=position.current
   function cancel(){cancelAnimationFrame(frame);frame=0}
   function move(stop:number,lean=0,scrub=false){
     goal=Math.round(stop)
     cancel()
     if(!renderer||reduce.matches||!visible||document.hidden){
       position.current=goal
       tilt=0
       if(visible&&!document.hidden)renderer?.draw(goal,0)
       return
     }
     if(scrub){
       frame=requestAnimationFrame(()=>{position.current=stop;renderer?.draw(stop,0);frame=0})
       return
     }
     const start=performance.now(),from=position.current,base=tilt
     const duration=from===goal?220:Math.min(970,520+Math.abs(from-goal)*155)
     function tick(now:number){
       const t=Math.min(1,Math.max(0,(now-start)/duration))
       const ease=t*t*(3-2*t)
       position.current=from+(stop-from)*ease
       tilt=base+(lean-base)*ease
       renderer?.draw(position.current,tilt)
       frame=t<1?requestAnimationFrame(tick):0
     }
     frame=requestAnimationFrame(tick)
   }
   animate.current=move
   function settle(){
     cancel()
     position.current=goal
     tilt=0
     if(visible&&!document.hidden)renderer?.draw(goal,0)
   }
   function lost(e:Event){
     e.preventDefault()
     cancel()
     setReady(false)
     setFallback(true)
   }
   function restored(){queueMicrotask(()=>{if(live&&renderer){settle();setReady(true)}})}
   if(!('IntersectionObserver' in window)){
     setFallback(true)
     return
   }
   const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;settle()})
   visibility.observe(el)
   document.addEventListener('visibilitychange',settle)
   reduce.addEventListener('change',settle)
   el.addEventListener('webglcontextlost',lost)
   el.addEventListener('webglcontextrestored',restored)
   // Start loading just before arrival. Only actual visibility allows motion.
   const nearby=new IntersectionObserver(entries=>{
     if(!live||!entries.some(entry=>entry.isIntersecting))return
     nearby.disconnect()
     import('./terrain').then(({createTerrain})=>{
       if(!live)return
       renderer=createTerrain(el,position.current,el.parentElement!.querySelectorAll<HTMLAnchorElement>('.pin'))
       setReady(true)
     }).catch(()=>{if(live)setFallback(true)})
   },{rootMargin:'160px 0px'})
   nearby.observe(el)
   return ()=>{
     live=false
     nearby.disconnect()
     cancel()
     visibility.disconnect()
     document.removeEventListener('visibilitychange',settle)
     reduce.removeEventListener('change',settle)
     el.removeEventListener('webglcontextlost',lost)
     el.removeEventListener('webglcontextrestored',restored)
     renderer?.dispose()
   }
 },[])
 const change=(i:number)=>{
    const next=(i+4)%4
    select(next)
    animate.current(next)
 }
 const [slug,title]=topics[selected]
 const Icon=icons[selected]
 return <section className="explore" aria-label="Featured tools">
   <div className="atlas" data-renderer={ready?'webgl':fallback||selected!==0?'svg':'poster'}
    onPointerDown={e=>{if(e.button!==0||e.target instanceof HTMLAnchorElement)return;drag.current={x:e.clientX,from:selected};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{
     const d=drag.current
     if(!d)return
     const delta=(d.x-e.clientX)/e.currentTarget.clientWidth
     const next=Math.max(0,Math.min(3,d.from+delta*3))
     if(Math.round(next)!==selected)select(Math.round(next))
     animate.current(next,0,true)
    }}
    onLostPointerCapture={()=>{drag.current=null;animate.current(selected)}}
    onPointerEnter={e=>{if(e.pointerType==='mouse')animate.current(selected,.46)}}
    onPointerLeave={()=>{if(!drag.current)animate.current(selected)}}>
     <div className="topography" aria-hidden="true"/>
     {!ready && (fallback || selected!==0
       ? <div className="backup" data-stop={selected}><Landscape/><Icon size={42}/></div>
       : <img className="terrainPoster" loading="lazy" src="/terrain.webp" alt="" /> )}
     <canvas ref={canvas} aria-hidden="true"/>
     {topics.map(([id,name],i)=><a key={id} className="pin" draggable={false} href={'/tools/'+id} aria-label={name} title={name}
       onPointerEnter={event=>{if(event.pointerType==='mouse'&&!drag.current&&selected!==i)change(i)}}
       onFocus={()=>{if(selected!==i)change(i)}}
       onClick={event=>{if(interactive&&event.detail&&(event.nativeEvent as PointerEvent).pointerType==='touch'){event.preventDefault();change(i)}}} data-selected={selected===i}/>)}
     <span className="mapHint">{ready || fallback
       ? <><MoveHorizontal size={17}/> {ready?'Drag or select a landmark':'Drag to explore'}</>
       : 'Featured tools'}</span>
   </div>
   <a href={'/tools/'+slug} className="destination">
    <Icon aria-hidden="true"/><span aria-live="polite" aria-atomic="true"><strong>{title}</strong><span>{bundles[slug].slice(0,2).map(id=>previewLabels[id]).join(' · ')}</span></span>
    <ArrowUpRight aria-hidden="true"/>
   </a>
   <div className="routePicker" data-static={!interactive}>
     <button type="button" onClick={()=>change(selected-1)} aria-label="Previous topic"><ArrowLeft size={20}/></button>
     <div className="routeStops">
     {topics.map((topic,i)=>{
       const Symbol=icons[i]
       const label=<><Symbol aria-hidden="true" size={21}/>{['Housing','Vehicles','Insurance','Sports'][i]}</>
       if(!interactive) return <a key={topic[0]} href={'/tools/'+topic[0]}>{label}</a>
       return <button type="button" key={topic[0]} onClick={()=>change(i)} aria-pressed={i===selected}
         onKeyDown={e=>{
          const to=({'ArrowRight':i+1,'ArrowLeft':i+3,Home:0,End:3} as Record<string,number>)[e.key]
          if(to===undefined)return
          e.preventDefault()
          change(to)
          e.currentTarget.parentElement?.querySelectorAll('button')[to%4].focus()
         }}>
         {label}
       </button>
     })}
     </div>
     <button type="button" onClick={()=>change(selected+1)} aria-label="Next topic"><ArrowRight size={20}/></button>
   </div>
 </section>
}
