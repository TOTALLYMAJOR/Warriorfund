'use client'
import {useState,useRef,useEffect} from 'react'
import {ArrowRight, ChevronDown, Search, X, BookOpen, Compass, Mail, Heart, BriefcaseBusiness, HeartPulse} from 'lucide-react'
import ActionPlan,{addTask,type Task} from './ActionPlan'
import Explorer from './Explorer'
import Miniature from './Miniature'
import {Answer, NeedGuide, References, type Topic} from './NeedGuide'
import {entries,discover,groupOf} from '../lib/discovery.mjs'
import FederalFinder,{Browse,federalSearch,isImmediate,Picks} from './FederalFinder'
import {exampleFor} from '../lib/federal-examples.mjs'
import {OutcomeAssets} from './FederalExamples'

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
const lifeEvents=[
  {label:'I received a denial',icon:Mail,ids:[]},
  {label:'I lost someone',icon:Heart,ids:['P12','B07','E06']},
  {label:'I’m leaving service',icon:BriefcaseBusiness,ids:['I04','T06','W20']},
  {label:'My health changed',icon:HeartPulse,ids:['M01','H46','M44']},
  {label:'A family member helps care for me',icon:Heart,ids:['M57','M66','C07']},
  {label:'My income dropped',icon:BriefcaseBusiness,ids:['P01','C11']},
  {label:'I care for a parent or child',icon:Heart,ids:['C07','M57','M69']},
  {label:'My disability rating went up',icon:Mail,ids:['M22','E06','M69']}
]
const categories=['All',...new Set(entries.map(t=>t[3]))]
export default function Directory({home=false}:{home?:boolean}){
 const [q,setQ]=useState(''),[cat,setCat]=useState('All')
 const [guide,setGuide]=useState<Topic|'start'|null>(null)
 const [browsing,browse]=useState(false)
 const [finding,setFinding]=useState(false)
 const [audience,prioritize]=useState('')
 const [event,setEvent]=useState<number>()
 const [ideas,setIdeas]=useState(false)
 const [plan,setPlan]=useState<Task[]>([])
 // Do not restore private choices from the browser's back-forward cache.
 useEffect(()=>{
   const restore=(event:PageTransitionEvent)=>{if(event.persisted)window.location.reload()}
   window.addEventListener('pageshow',restore)
   return ()=>window.removeEventListener('pageshow',restore)
 },[])
 const steps={items:plan,save:(task:Task)=>setPlan(current=>addTask(current,task))}
 const [searchId,submit]=useState(0)
 const ref=useRef<HTMLInputElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 const guidedEntry=useRef<HTMLButtonElement>(null)
 const browseEntry=useRef<HTMLButtonElement>(null)
 // The home buttons unmount while the finder is open. Keep the ref, not the old node.
 const finderReturn=useRef<typeof guidedEntry|null>(null)
 const suggestions=useRef<HTMLButtonElement>(null)
 const section=useRef<HTMLElement>(null)
 const active=!!q.trim()
 const {tools,answer,group,references,filtered}=discover(q,cat)
 const hits=active?federalSearch(q):[]
 const urgent=hits.length>0&&isImmediate(hits[0].id)
 const showFederal=finding||(active&&hits.length>0&&(!filtered||urgent))
 const broadGuide=group==='notice'||(group==='housing'&&!exampleFor(q))
 const guided=guide??(showFederal&&(urgent||!broadGuide)?null:group)
 const direct=answer&&(!finding||!hits.length||groupOf(answer.id)==='notice'||answer.id==='pendingClaim')
 const popular=home&&!active&&!guided&&!finding
 const missed=active&&!showFederal&&!answer&&!group&&!tools.length&&!references.length
 const items=popular?[]:missed&&!filtered?entries:entries.filter(row=>tools.includes(row[0]))
 const status=finding?'Federal benefits':guided?'Guided help':answer?'Suggested next step':showFederal&&!tools.length?'Find a program':references.length?'Related resources':
   missed?filtered?'No matches in this topic':'No matches. Try another phrase.':tools.length+(tools.length===1?' tool':' tools')
 function focusResults(keepHeader=false){
   requestAnimationFrame(()=>{
     const heading=section.current?.querySelector<HTMLElement>('.needGuide h2, .headingRow:has(#results.sr-only) ~ .federal h2')??section.current?.querySelector<HTMLElement>('#results')
     heading?.focus({preventScroll:true})
     if(keepHeader)window.scrollTo(0,0)
     heading?.scrollIntoView({block:keepHeader?'nearest':'start'})
   })
 }
 function open(topic:Topic|'start'){
   finderReturn.current=null
   setFinding(false)
   setGuide(topic)
   focusResults()
 }
 function startFinder(all:boolean){
   if(popular)finderReturn.current=all?browseEntry:guidedEntry
   if(all)setQ('')
   browse(all)
   setGuide(null)
   setFinding(true)
   setCat('All')
   focusResults(popular||all)
 }
 const find=()=>startFinder(false)
 const explore=()=>startFinder(true)
 function clear(){
   const returnTo=finderReturn.current
   finderReturn.current=null
   browse(false)
   prioritize('')
   setFinding(false)
   setGuide(null)
   setQ('')
   setCat('All')
   requestAnimationFrame(()=>(returnTo?.current??ref.current)?.focus())
 }
 return <>
 <OutcomeAssets/>
 <section className={(home?'guideHero':'directoryHead')+(active||guided||finding?' exploring':'')}>
 <div className="wrap relative"><div className="intro">
 <div className="guideLabel">
   <div className="eyebrow"><span className="rule"/> {finding?'Private · No account needed':'Veterans benefits guide'}</div>
   {!home&&!guided&&!finding&&<button ref={trigger} className="chooseGuide" onClick={()=>open('start')}><Compass size={17} aria-hidden/>Guide me</button>}
 </div>
 <h1 className={finding?'sr-only':''}>{finding?<>Find <em>federal benefits</em></>:home?<>What do you need<br/><em>help with today?</em></>:<>Explore <em>free tools</em></>}</h1>
 {home&&!finding&&<p>Federal benefits for veterans and families.</p>}
 <form role="search" className="search" onSubmit={e=>{e.preventDefault();submit(n=>n+1);focusResults()}}>
 <Search size={23} aria-hidden="true"/><input type="text" autoComplete="off" spellCheck={false} maxLength={160} ref={ref} value={q}
 onChange={e=>{setGuide(null);setQ(e.target.value)}} aria-label="Search benefits and tools" placeholder={home?'Try “rent help”':'Try “a van”'}/>
 {q&&<button type="button" aria-label="Clear search" onClick={()=>{setQ('');prioritize('');setGuide(null);ref.current?.focus()}}><X/></button>}<button type="submit" className="btn">Search</button></form>
 {!!plan.length&&<button className="planShortcut" onClick={()=>document.getElementById('my-steps')?.focus()}>My next steps ({plan.length}) <ArrowRight size={16} aria-hidden/></button>}
 {popular&&<div className="entryLinks">
   <button ref={guidedEntry} className="findFederal" onClick={find}><Compass aria-hidden/>Find my benefits</button>
   <button ref={browseEntry} className="browseFederal" onClick={explore}>Explore all benefits <ArrowRight aria-hidden/></button>
   <button ref={suggestions} aria-expanded={ideas} onClick={()=>{setIdeas(!ideas);setEvent(undefined);if(!ideas)requestAnimationFrame(()=>document.getElementById('hidden-ideas')?.focus())}}>Benefits you might miss <ChevronDown aria-hidden/></button>
   <a href="/tools">Explore free tools <ArrowRight aria-hidden/></a>
 </div>}
 </div>{home&&<Explorer topics={entries.slice(0,4)}/>}</div></section>
 <section className="wrap directory" ref={section}>
 {popular?ideas?<div className="morePaths">
   <h2 id="hidden-ideas" tabIndex={-1}>Benefits you might miss</h2>
   <Picks ids={['M44','P04','M66']} plan={steps}/>
   <button className="chooseGuide" onClick={()=>{setIdeas(false);suggestions.current?.focus()}}>Close suggestions</button>
 </div>:<details className="morePaths">
   <summary>Something changed in my life <ChevronDown size={20} aria-hidden/></summary>
   <section className="lifeEvents" aria-labelledby="recent-change">
   <h2 className="sr-only" id="recent-change">Recent changes</h2>
   <div>{lifeEvents.map(({label,icon:Icon,ids},i)=>
     <div key={label}>
       <button aria-expanded={event===i} onClick={()=>setEvent(event===i?undefined:i)}><Icon size={21} aria-hidden/><span>{label}</span><ArrowRight size={17} aria-hidden/></button>
       {event===i&&<>
         {!ids.length?<div><p>Check the options and deadline on your letter. A VA benefit decision and a caregiver decision can have different review paths.</p>
           <button onClick={()=>open('notice')}>Review my decision letter</button></div>:<Picks ids={ids} plan={steps}/>}
         {i===1&&<button onClick={()=>open('survivor')}>Guide me after a loss</button>}
       </>}
     </div>
   )}</div>
   <button ref={trigger} className="chooseGuide" onClick={()=>open('start')}><Compass size={17} aria-hidden/>Guide me</button>
 </section></details>:<>
 {!home&&!guided&&!finding&&<div className="actions filters">{categories.map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>}
 <div className="headingRow"><h2 className={finding?'sr-only':''} tabIndex={-1} id="results" aria-live="polite">{status}</h2>
 {finding?<button onClick={clear}>Close finder</button>:!guided&&(q||cat!=='All')&&<button onClick={clear}>Clear filters</button>}</div>
 {browsing?<Browse query={q} urgent={urgent} reset={()=>setQ('')} audience={audience} prioritize={prioritize} plan={steps}/>:guided?<NeedGuide plan={steps} key={guide??q} find={find} initial={guided==='start'?undefined:guided} close={()=>{
   if(group)setQ('')
   setGuide(null)
   requestAnimationFrame(()=>{(trigger.current??ref.current)?.focus()})
 }}/>:<>
 {direct&&answer&&<Answer item={answer} open={open} plan={steps}/>}
 {!showFederal&&!!references.length&&<References ids={references}/>}
 {missed&&<div className="recoverSearch">
   <p>{filtered?'There is help outside the selected topic.':'Try a short phrase like “a safer shower” or “caregiver stipend”. You can also browse the nine tools below.'}</p>
   {filtered?<button className="btn" onClick={()=>{setCat('All');focusResults()}}>Search all topics</button>:
     <div className="actions"><button className="btn" onClick={()=>open('start')}>Choose by need <ArrowRight aria-hidden/></button>
       <a href="https://www.va.gov/contact-us/" target="_blank" rel="noopener noreferrer">Find the right VA office<span className="sr-only"> (opens in a new tab)</span></a></div>}
 </div>}
 {!finding&&!!items.length&&<div className="cards">{items.map(row=>{
 const i=entries.indexOf(row)
 return <a key={row[0]} href={'/tools/'+row[0]} className={'tile tone'+i%4}>
 <Miniature index={i}/>
 <div><h3>{row[1]}</h3><p><span className="purpose">{row[2]}</span><span className="shortPurpose">{mobilePurpose[row[0]]}</span></p></div><ArrowRight aria-hidden="true" className="go"/></a>
 })}</div>}
 {showFederal&&!(finding&&answer&&!hits.length)&&<FederalFinder explore={explore} key={q+':'+searchId}
   audience={audience} prioritize={prioritize} plan={steps} hits={hits} query={q} compact={!!direct||(!finding&&!!items.length)}
   show={label=>{setQ(label);find()}} notice={()=>open('notice')} expand={find} clearQuery={()=>{if(active){setQ('');setFinding(true)}focusResults()}}/>}
 {!home&&!finding&&!q.trim()&&<aside className="strip"><BookOpen size={32}/><div><h2>Helping someone else?</h2><p>Prepare a clean, printable guide for a veteran or family member.</p></div><a className="btn secondary" href="/resources">Explore resources <ArrowRight/></a></aside>}
 </>}
 </>}
 </section>
 {!!plan.length&&<ActionPlan items={plan} update={setPlan} done={()=>ref.current?.focus()}/>}
 </>
}
