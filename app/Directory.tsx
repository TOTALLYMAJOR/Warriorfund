'use client'
import {useState,useRef} from 'react'
import {ArrowRight, Search, X, CheckCircle2, LockKeyhole, BookOpen} from 'lucide-react'
import Explorer from './Explorer'
import Miniature from './Miniature'
const entries=[
 ['housing','Home adaptations','Explore grants for changes to your home.','Housing','house ramps wheelchair accessible living sah sha tra residence'],
 ['auto','Accessible vehicles','Check what to confirm before buying or adapting a vehicle.','Vehicles','car auto van equipment timing allowance truck driving wheelchair ramps lift mobility'],
 ['insurance','Life insurance','Understand your VGLI coverage options after service.','Insurance','sgli premiums separation'],
 ['adaptive-sports','Adaptive sports','Explore training support for competitive athletes.','Health & family','rugby cycling basketball olympics stipend wheelchair paralympic'],
 ['purchase','Compare vehicle quotes','Compare two prices and see how much funding you may need.','Vehicles','car van auto buy purchase cost calculator budget cash accessible wheelchair afford'],
 ['care','Health care','Get ready to apply for VA health care.','Health & family','medical healthcare clinic treatment'],
 ['family','Caregiver support','Find resources for family members and caregivers.','Health & family','caregivers family help'],
 ['statement','Benefits statement','Separate amounts, estimates and services in a sample statement.','Planning','money income records report overview'],
 ['review','Review dates','Plan a follow-up without creating an official deadline.','Planning','calendar reminder future date review']
]
const mobilePurpose: Record<string,string> = {
 housing:'Explore grants for home changes.',
 auto:'Check before you buy or adapt.',
 insurance:'Review VGLI options.',
 'adaptive-sports':'Explore training support.',
 purchase:'See the funding gap.',
 care:'Prepare to apply.',
 family:'Find family resources.',
 statement:'Separate savings from estimates.',
 review:'Plan a follow-up.'
}
const categories=['All',...new Set(entries.map(t=>t[3]))]
export default function Directory({home=false}:{home?:boolean}){
 const [q,setQ]=useState(''),[cat,setCat]=useState('All')
 const ref=useRef<HTMLInputElement>(null)
 const matches=entries.filter(row=>(cat==='All'||row[3]===cat)&&q.trim().toLowerCase().split(/\s+/).every(w=>row.join(' ').toLowerCase().includes(w)))
 const popular=home&&!q.trim()
 const items=popular?entries.slice(4,8):matches.length?matches:entries
 function clear(){setQ('');setCat('All');ref.current?.focus()}
 return <>
 <section className={home?'guideHero':'directoryHead'}>
 <div className="wrap relative"><div className="intro">
 <div className="eyebrow"><span className="rule"/> Veterans benefits guide</div>
 <h1>{home?<>Your benefits,<br/><em>a clearer path.</em></>:<>Explore <em>free tools</em></>}</h1>
 {home&&<p>For veterans, families and caregivers.</p>}
 <form role="search" className="search" onSubmit={e=>{e.preventDefault();const results=document.getElementById('results');results?.focus();results?.scrollIntoView({block:'start'})}}>
 <Search size={23} aria-hidden="true"/><input type="text" autoComplete="off" spellCheck={false} ref={ref} value={q} onChange={e=>setQ(e.target.value)} aria-label="Search benefits and tools" placeholder="Benefits or tools"/>
 {q&&<button type="button" aria-label="Clear search" onClick={clear}><X/></button>}<button type="submit" className="btn">Search</button></form>
 {home&&<div className="promises">{popular?<><span><CheckCircle2/>Free to use</span><span><LockKeyhole/>No account required</span></>:<a href="#results">{matches.length?'View results ('+matches.length+')':'No matches. Browse all tools'} ↓</a>}</div>}
 {popular&&<div className="entryLinks"><a href="/tools">Explore free tools <ArrowRight aria-hidden/></a><a href="/software">Preview the software <ArrowRight aria-hidden/></a></div>}
 </div>{home&&<Explorer topics={entries.slice(0,4)}/>}</div></section>
 <section className="wrap directory">
 {!home&&<div className="actions filters">{categories.map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>}
 <div className="headingRow"><h2 tabIndex={-1} id="results" aria-live="polite">{popular?'More free tools':matches.length?(matches.length===1?'1 tool':matches.length+' tools'):'No matches'}{q.trim()&&<> for “{q.trim()}”</>}{!matches.length&&'. Showing all tools.'}</h2>
 {popular?<a href="/tools">View all 9 tools <ArrowRight/></a>:(q||cat!=='All')&&<button onClick={clear}>Clear filters</button>}</div>
 <div className={popular?'cards featured':'cards'}>{items.map(row=>{
 const i=entries.indexOf(row)
 return <a key={row[0]} href={'/tools/'+row[0]} className={'tile tone'+i%4}>
 <Miniature index={i}/>
 <div><h3>{row[1]}</h3><p><span className="purpose">{row[2]}</span><span className="shortPurpose">{mobilePurpose[row[0]]}</span></p></div><ArrowRight aria-hidden="true" className="go"/></a>
 })}</div>
 {!q.trim()&&<><aside className="strip"><BookOpen size={32}/><div><h2>Helping someone else?</h2><p>Prepare a clean, printable guide for a veteran or family member.</p></div><a className="btn secondary" href="/resources">Explore resources <ArrowRight/></a></aside>
 <div className="after"><Miniature records index={5}/><div><h2>Organize your records and follow-ups</h2><p>Try fictional examples for medical bills, household appointments and property.</p><a href="/software/household">Try a household example <ArrowRight/></a></div></div></>}
 </section></>
}
