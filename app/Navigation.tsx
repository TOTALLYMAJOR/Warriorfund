'use client'
import {usePathname} from 'next/navigation'
import {Menu,X,LockKeyhole} from 'lucide-react'
import {useState,useRef} from 'react'
export default function Navigation(){
 const path=usePathname(),[open,set]=useState(false),btn=useRef<HTMLButtonElement>(null)
 return <div className="navGroup"
 onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) set(false)}}
 onKeyDown={e=>{if(e.key==='Escape'){set(false);btn.current?.focus()}}}>
 <button ref={btn} type="button" className="navToggle" aria-expanded={open} aria-controls="nav" onClick={()=>set(!open)}>{open?<X/>:<Menu/>} <span>Menu</span></button>
 <nav id="nav" className={open?'expanded':''} aria-label="Main">
 {Object.entries({'/':'Home','/tools':'Free tools','/resources':'Resources','/software':'Software preview'}).map(([href,title])=><a key={href} href={href} aria-current={path===href?'page':undefined} className={href!=='/'&&path.startsWith(href+'/')?'sub':''}>{title}</a>)}
 <a className="privacy" href="/privacy" aria-current={path==='/privacy'?'page':undefined}><LockKeyhole size={17}/>Privacy</a></nav></div>
}
