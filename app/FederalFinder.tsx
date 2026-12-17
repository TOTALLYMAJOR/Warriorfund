'use client'

import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ChevronDown,Clock3,LockKeyhole} from 'lucide-react'
import catalog from '../lib/federal-catalog.generated.json'
import {CaseStep,Examples,OutcomeChoices} from './FederalExamples'
import {exampleFor} from '../lib/federal-examples.mjs'
import {relatedPrograms} from '../lib/federal-connections.mjs'
import {matchFamilies} from '../lib/federal-match.mjs'
import {audiences,needs,topics} from '../lib/federal-needs.mjs'
import FederalDetail,{Contact,Warning} from './FederalDetail'
import type {PlanControls} from './ActionPlan'
import type {Family,Match} from './federal'

const families:Family[]=catalog.families
const index=new Map(families.flatMap(f=>f.routes.map(r=>[r.id,f] as const)))
export const federalSearch=(query:string)=>matchFamilies(families,{query})
export const isImmediate=(id:string)=>index.get(id)?.priority==='Immediate'
const guarded=families.filter(f=>f.warning).length
const batch=6
const startingNeeds=['housing','caregiver','survivor']

function Illustration({id}:{id:string}){
  // Alternate scenes from the existing records artwork for overlapping topics.
  const records:Record<string,number>={education:4,transition:0,family:5}
  const record=records[id]
  const art=record??needs.find(n=>n.id===id)?.art??6
  return <span aria-hidden className={'guideArt'+(record!==undefined?' alternateScene':'')}
    style={{backgroundPosition:art%3*50+'% '+Math.floor(art/3)*50+'%'}}/>
}

const outcomesByNeed:Record<string,{title:string,ids:string[]}>={
  caregiver:{title:'What would help with caregiving?',ids:['M57','M66','C07']},
  housing:{title:'What would help with housing?',ids:['H02','H11','H41']},
  survivor:{title:'What do you need after a loss?',ids:['B01','P12','P02']}
}

const targets:Record<string,Record<string,string>>={
  caregiver:{M57:'I need a break',M66:'Ongoing support',C07:'Time off work'},
  survivor:{B01:'Arrange a burial',P12:'Check compensation',P02:'Check a pension'},
  housing:{H02:'A place tonight',H11:'Help with rent',H41:'Adapt my home'},
  care:{M01:'Enroll in care',M10:'Manage bills',M59:'Comfort care'},
  education:{E01:'Tuition',E06:'Help for dependents',W01:'Job retraining'},
  transition:{W12:'Prepare to leave',W20:'Unemployment',I04:'Keep life insurance'},
  work:{W01:'Job training',W18:'Federal jobs',W15:'Start a business'},
  family:{M69:'Health coverage',E06:'Education',C07:'Work leave'},
  income:{D01:'Disability',P01:'Veterans Pension',M10:'Medical bills'},
  insurance:{I04:'Life insurance',T06:'After separation',M69:'Family coverage'}
}

function Reminders({rows,open}:{rows:Match[],open:(m:Match)=>void}){
  const confirm=rows.find(m=>!!index.get(m.id)?.warning)
  const timed=rows.find(m=>{
    const f=index.get(m.id)!
    return !f.warning&&f.priority==='Time-sensitive'
  })
  if(!confirm&&!timed)return null
  return <div className="reviewPointers">
    {confirm&&<button data-pointer={confirm.id} onClick={()=>open(confirm)}>
      <strong>You may need to confirm</strong>{index.get(confirm.id)!.name} · Ask the agency before relying on it.
    </button>}
    {timed&&<button data-pointer={timed.id} onClick={()=>open(timed)}>
      <strong>Keep an eye on</strong>{index.get(timed.id)!.name} · Check timing with the agency.
    </button>}
  </div>
}

function UrgentLinks(){
  return <aside aria-label="Urgent help in the US" className="urgentLinks">
    <a href="tel:911">Emergency · 911</a>
    <a href="tel:988">Crisis · 988, press 1</a>
    <a href="tel:8774243838">Housing · 877-424-3838</a>
  </aside>
}

type Picks={ids:string[],plan:PlanControls}
const reasons:Record<string,string>={
  M57:'When someone needs a break, short-term care can give them time off.',
  M66:'If a family member provides daily personal care, ask about a caregiver stipend.',
  C07:'If work gets in the way of caring for a veteran, check military caregiver leave.',
  H46:'If stairs or a bathroom are hard to use, ask about medically necessary home changes.',
  H41:'If a service-connected disability limits access, check grants for adapting a home.',
  M44:'If appointments cost you money, check travel reimbursement.',
  M47:'If getting to VA care is hard, ask about a ride.',
  S06:'If your activity needs special equipment, ask about a prescription for adaptive gear.',
  V05:'If driving has changed, ask about an assessment and training.',
  M01:'If your health changed, check access to VA health care.',
  M69:'If your family needs health coverage, check who CHAMPVA covers.',
  P01:'If income fell, check wartime service, age or disability and financial limits for a pension.',
  P04:'If you need daily help, ask about an extra payment with a VA pension.',
  C11:'If you receive a VA pension, check for a phone or internet discount.',
  P12:'After a death, check whether survivors can receive monthly support.',
  B07:'If you paid funeral costs, ask which expenses VA may cover.',
  E06:'If a spouse or child is studying, check education support tied to disability or loss.',
  I04:'When military coverage ends, check the deadline to switch life insurance.',
  T06:'When service ends, ask whether your family has temporary health coverage.',
  W20:'If you are leaving service without a job, check unemployment support.',
  D01:'If a condition is tied to service, check compensation and evidence requirements.',
  W01:'If a service-connected condition affects work, check training and employment support.',
  E30:'If a disability is total and permanent, check federal student loan discharge.',
  M22:'If your rating changed, check which VA dental care rules apply.'
}
export const bundles:Record<string,string[]>={
  housing:['H46','M57','P04'],auto:['M44','V05','S06'],
  insurance:['I04','T06','M69'],'adaptive-sports':['S06','V05','M47']
}
export const previewLabels:Record<string,string>={
  H46:'Home changes',M57:'Caregiver breaks',M44:'Travel costs',V05:'Driver training',
  I04:'Life coverage',T06:'Transition care',S06:'Adaptive gear',M47:'Rides to care'
}
function Trail({initial,plan,back,preferred=false}:{initial:Match,plan:PlanControls,back:()=>void,preferred?:boolean}){
  const [selected,select]=useState(initial)
  const [history,remember]=useState<{match:Match,routeId:string,choice:string}[]>([])
  const original=history.at(-1)
  const [restored,restore]=useState<{routeId:string,choice:string}>()
  useEffect(()=>{
    const heading=document.querySelector<HTMLElement>('[data-family="'+selected.id+'"] h2')
    heading?.focus({preventScroll:true})
    heading?.scrollIntoView({block:'start'})
  },[selected.id])
  return <FederalDetail key={selected.id} plan={plan} family={index.get(selected.id)!} match={selected} asOf={catalog.asOf}
      preferred={preferred&&!original}
      related={relatedPrograms(index.get(selected.id)!,families).map(({id,reason}:{id:string,reason:string})=>({program:index.get(id)!,reason}))} previous={restored}
      compare={(other,routeId,choice,reason)=>{
        remember([...history,{match:selected,routeId,choice}])
        restore(undefined)
        select({id:other.id,reason:reason+' · From '+index.get(selected.id)!.name})

      }}
      returnTo={original?()=>{
        select(original.match)
        restore(original)
        remember(history.slice(0,-1))
      }:undefined}
      back={back}/>
}
export function Picks({ids,plan}:Picks){
  const [item,pick]=useState<Match>()
  const root=useRef<HTMLDivElement>(null)
  return <div className="federal picks" ref={root}>
    {item?<Trail initial={item} plan={plan} back={()=>{
      pick(undefined)
      requestAnimationFrame(()=>root.current?.querySelector<HTMLElement>('[data-pick="'+item.id+'"]')?.focus())
    }}/>:ids.map((id,i)=>{
      const family=index.get(id)!
      return <div key={id}>
        {i<2&&<h3>{i?'Worth checking':'Start here'}</h3>}
        <button data-pick={id} onClick={()=>pick({id,reason:reasons[id]})}>
          <span><strong>{family.name}</strong>{reasons[id]}</span><ArrowRight aria-hidden size={18}/>
        </button>
      </div>
    })}
  </div>
}

const questions=[
  ['Where are you in your service?', ['I’ve left service','P01'],['I’m leaving soon','I04','T06'],['I’m still serving','T06']],
  ['What’s happening with a disability claim?', ['I have a rating','W01','M22'],['I’m waiting for a decision','D01'],['I haven’t filed','D01']],
  ['Who else is involved?', ['Someone helps care for me','M57','M66'],['I care for a veteran','C07','M57'],['A spouse or child','M69','E06'],['Just me']],
  ['What would help most?', ['Getting around','M44','H46'],['Covering everyday costs','P01','C11'],['Help with daily care','P04','M57'],['Finding work','W01']]
] as const
function QuickCheck({plan,exit}:{plan:PlanControls,exit:()=>void}){
  const [answers,set]=useState<string[][]>([])
  const question=questions[answers.length]
  const heading=useRef<HTMLHeadingElement>(null)
  function step(next:string[][]){
    set(next)
    requestAnimationFrame(()=>heading.current?.focus())
  }
  const priorities=answers.slice().reverse()
  const ids=[...new Set([...priorities.flatMap(row=>row.slice(0,1)),...priorities.flat()])]
  const [expanded,expand]=useState(false)
  return <div className="quickCheck">
    <p className="eyebrow">{question?'Question '+(answers.length+1)+' of 4':'Your starting points'}</p>
    <h2 ref={heading} tabIndex={-1}>{question?question[0]:ids.length?'Benefits to explore':'A few ideas to explore'}</h2>
    <p className="federalFine">{question?'Your choices stay on this page. You can skip any question.':'These are suggestions. Only the agency can confirm eligibility.'}</p>
    {question?<div className="quickAnswers">
      {question.slice(1).map(option=><button key={option[0]} onClick={()=>step([...answers,[...option].slice(1)])}>{option[0]}</button>)}
      <button onClick={()=>step([...answers,[]])}>Not sure</button>
    </div>:<>
      <Picks ids={ids.length?ids.slice(0,expanded?ids.length:3):['M44','M57','H46']} plan={plan}/>
      {ids.length>3&&<button className="moreFederal" aria-expanded={expanded} onClick={()=>expand(!expanded)}>
        {expanded?'Show fewer ideas':'More from my answers · '+(ids.length-3)}
      </button>}
    </>}
    <div className="actions">
      {!!answers.length&&<button onClick={()=>step(answers.slice(0,-1))}>Back one question</button>}
      <button onClick={exit}>Browse by topic</button>
    </div>
  </div>
}

function ByNeed({choose,notice,show,check}:{check:()=>void,choose:(key:string)=>void,notice:()=>void,show:(label:string)=>void}){
  const [more,expand]=useState(false)
  const first=needs.filter(n=>startingNeeds.includes(n.id))
  const rest=needs.filter(n=>!startingNeeds.includes(n.id))
  return <>
    <p className="eyebrow">Step 1 · Your needs</p>
    <h2 tabIndex={-1}>What would help right now?</h2>
    <p className="finderPrivacy"><LockKeyhole size={15} aria-hidden/> Choices stay on this page. Leave out personal details.</p>
    <button className="moreFederal" onClick={check}>Help me choose · 4 questions <ArrowRight aria-hidden size={17}/></button>
    <div className="guideTopics federalTopics firstNeeds">{first.map(n=>
      <button key={n.id} data-topic={n.id} className={'tone'+n.art%4} onClick={()=>choose(n.id)}>
        <Illustration id={n.id}/>
        <span><strong>{n.label}</strong>{n.hint}</span>
        <ArrowRight aria-hidden size={17}/>
      </button>
    )}</div>
    <button className="moreFederal" aria-expanded={more} aria-controls="more-needs" onClick={()=>expand(!more)}>
      {more?'Show fewer topics':'Show more topics'} <ChevronDown size={17} aria-hidden/>
    </button>
    <div hidden={!more} id="more-needs">
    <div className="guideTopics federalTopics">{rest.map(n=>
      <button key={n.id} data-topic={n.id} className={'tone'+n.art%4} onClick={()=>choose(n.id)}>
        <Illustration id={n.id}/>
        <span><strong>{n.label}</strong>{n.hint}</span>
        <ArrowRight aria-hidden size={17}/>
      </button>
    )}</div>
    <Examples show={show}/>
    <div className="federalAll">
      <button className="btn" onClick={()=>choose('all')}>Browse all {families.length} programs <ArrowRight aria-hidden/></button>
      <button onClick={notice}>I received a VA decision or bill <ArrowRight size={16} aria-hidden/></button>
    </div>
    </div>
  </>
}

function FederalList({matches,compact,select,expand,initial,secondary}:{
  secondary:boolean,
  initial:number,matches:Match[],compact:boolean,select:(m:Match)=>void,expand:()=>void
}){
  const [limit,show]=useState(initial)
  const shown=matches.slice(0,compact?3:limit)
  return <>
    <div className="familyResults">
      {shown.map((m,i)=>{
        const f=index.get(m.id)!
        const variant=f.routes.find(r=>r.id===m.routeId)
        return <button key={m.id} data-program={m.id} onClick={()=>select(m)}>
          <span>
            {i===0&&!compact&&!secondary&&<Illustration id={topics[f.id].needs[0]}/>}
            <span className="matchReason">{i===0&&!compact&&!secondary&&!f.warning?'Start here · ':''}{m.reason.split(' · ')[0]}</span>
            <strong className="familyTitle">{f.name}</strong>
            {variant&&variant.name!==m.reason&&<span>{variant.name}</span>}
            {f.priority==='Time-sensitive'&&<span className="timingFlag"><Clock3 aria-hidden size={15}/> Check timing</span>}
            {f.warning?<Warning family={f}/>:<span>{i===0&&!compact?f.unsure:f.question}</span>}
          </span>
          <ArrowRight className="familyArrow" size={19} aria-hidden/>
        </button>
      })}
    </div>
    {compact?<button className="moreFederal" onClick={expand}>Refine federal results <ArrowRight size={17} aria-hidden/></button>:
      matches.length>limit&&<button className="moreFederal" onClick={()=>{
        show(limit+batch)
        requestAnimationFrame(()=>document.querySelector<HTMLElement>('[data-program="'+matches[limit].id+'"]')?.focus())
      }}>Show more · {matches.length-limit} left <ChevronDown size={17} aria-hidden/></button>}
  </>
}

type Options={show:(label:string)=>void,audience:string,prioritize:(role:string)=>void,plan:PlanControls,query:string,hits:Match[],compact:boolean,expand:()=>void,clearQuery:()=>void,notice:()=>void}
export default function FederalFinder({query,hits,compact,expand,clearQuery,notice,plan,audience,prioritize,show}:Options){
  const [checking,check]=useState(false)
  const [need,setNeed]=useState('')
  const [guardedOnly,limit]=useState(false)
  const [selected,select]=useState<Match>()
  const [moreResults,setMoreResults]=useState(false)
  const [goal,requestGoal]=useState('')
  const pointer=useRef('')
  const shown=useRef(3)
  const root=useRef<HTMLElement>(null)
  const topic=needs.find(n=>n.id===need)
  const searching=!!query.trim()
  const matches=need||audience||guardedOnly?matchFamilies(families,{query,need:topic?.id,audience,guardedOnly}):hits
  const focusTopic=topic?.id??(searching&&matches.length?topics[matches[0].id]?.needs[0]:'')
  const options=Object.entries(targets[focusTopic]??{}).filter(([id])=>matches.some(m=>m.id===id&&!index.get(id)?.warning))
  const priority=options.length>1&&!guardedOnly?options.find(([id])=>id===goal):undefined
  const results=priority?matches.map(m=>m.id===priority[0]?{...m,reason:'Your priority · '+priority[1]}:m)
    .sort((a,b)=>Number(isImmediate(b.id))-Number(isImmediate(a.id))||Number(b.id===goal)-Number(a.id===goal)):matches
  const first=searching&&hits.length?index.get(hits[0].id):null
  const sample=searching&&!compact&&!guardedOnly&&first?.priority!=='Immediate'?exampleFor(query):undefined
  const featured=sample&&results[0]?.id===sample.programs[0]&&!index.get(sample.programs[0])?.warning?sample:undefined
  const work=featured?.id==='care-at-home'
  const situation=!searching?topic?.id:work?'caregiver':
    !compact&&results[0]?.id==='P12'&&results.some(m=>m.id==='B01')?'survivor':undefined
  const group=situation?outcomesByNeed[situation]:undefined
  const ids=work?['C07','M66','M57']:group?.ids??[]
  const choices=ids.flatMap(id=>results.filter(m=>m.id===id&&!index.get(id)?.warning))
  if(priority)choices.sort((a,b)=>Number(b.id===goal)-Number(a.id===goal))
  const compare=!!group&&choices.length===3&&!guardedOnly
  const adjacent=compare&&situation==='survivor'?results.filter(m=>['P23','B07'].includes(m.id)&&!index.get(m.id)?.warning):[]
  const remaining=compare?results.filter(m=>!choices.includes(m)&&!adjacent.includes(m)):results
  const relevant=results.filter(m=>!!index.get(m.id)?.warning).length
  function focus(selector='h2'){
    requestAnimationFrame(()=>{
      const el=root.current?.querySelector<HTMLElement>(selector)
      el?.focus({preventScroll:true})
      if(selector==='h2')root.current?.scrollIntoView({block:'start'})
      else el?.scrollIntoView({block:'center'})
    })
  }
  function choose(need:string){
    requestGoal('')
    setMoreResults(false)
    shown.current=3
    setNeed(need)
    limit(false)
    focus()
  }
  return <section className="federal" ref={root} aria-label="Federal benefits">
    {selected?<Trail initial={selected} plan={plan}
      preferred={(featured?.id==='care-at-home'&&selected.id==='C07')||selected.id===priority?.[0]}
      back={()=>{
        select(undefined)
        focus(pointer.current||'[data-program="'+selected.id+'"]')
        pointer.current=''
      }}/>:
    !searching&&checking?<QuickCheck plan={plan} exit={()=>{check(false);focus()}}/>:
    !searching&&!need?<ByNeed check={()=>{check(true);focus()}} choose={choose} notice={notice} show={show}/>:<>
      {searching&&first?.priority==='Immediate'&&!compact&&<Contact family={first}/>}
      {(!compact&&!searching)&&<button className="backResults" onClick={()=>choose('')}><ArrowLeft size={17} aria-hidden/> All needs</button>}
      {searching&&!compact&&<button className="editSearch" onClick={()=>document.querySelector<HTMLInputElement>('.search input')?.focus()}>Edit search · “{query.trim()}”</button>}
      {!!topic&&!searching&&<p className="eyebrow">Step 2 · {topic.label}</p>}
      <h2 tabIndex={-1}>{compare?group.title:compact?'Related federal programs':topic?.label??(searching?'Federal results':'All federal programs')}</h2>
      {!compact&&<>
        {!searching&&(!topic||topic.id==='care')&&<UrgentLinks/>}
        {!searching&&topic?.id==='housing'&&<a className="housingCall" href="tel:8774243838">At risk of losing housing? Call VA now at 877-424-3838</a>}
        {compare?<OutcomeChoices plan={plan} options={choices.map(m=>({id:m.id,open:()=>{select(m);focus()}}))}/>:
          featured&&<CaseStep item={featured} family={index.get(featured.programs[0])!} plan={plan} asOf={catalog.asOf}/>}
        {compare&&situation==='survivor'&&<div className="otherSteps">
          <p>Ask VA to compare Dependency and Indemnity Compensation (DIC) with Survivors Pension before counting on either payment.</p>
          {adjacent.map(m=>
            <button key={m.id} data-program={m.id} onClick={()=>{select(m);focus()}}>{m.id==='P23'?'Continue an open claim':'Check funeral expenses'} <ArrowRight size={16} aria-hidden/></button>
          )}
        </div>}
        <details className="matchFilters">
          <summary>Refine results{audience?' · '+audiences.find(a=>a.id===audience)?.label:''}</summary>
          <div className="finderFilters">
          <label className="federalSelect">What do you need?
            <select value={topic?.id??''} onChange={e=>{requestGoal('');setNeed(e.target.value||'all')}}>
              <option value="">All needs</option>
              {needs.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
          </label>
          <label className="federalSelect">Who needs help? (optional)
            <select value={audience} onChange={e=>prioritize(e.target.value)}>
              <option value="">No preference</option>
              {audiences.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
          </label>
        </div>
        <p className="federalFine">The need narrows this list. Your role moves likely options up without hiding others. Only the agency can decide eligibility.</p>
        {!guardedOnly&&options.length>1&&<fieldset className="visitPriorities">
          <legend>What should come first? (optional)</legend>
          <p>Move one goal up the list. You can still compare the other options.</p>
          <div>{[...options,['','Not sure / skip']].map(([id,label])=>
            <button key={id} aria-pressed={goal===id} onClick={()=>requestGoal(id)}>{label}</button>
          )}</div>
          {priority&&<p role="status">{priority[1]} is your priority. Urgent contacts stay available.</p>}
        </fieldset>}
        </details>
        {compare&&<button className="moreFederal" aria-expanded={moreResults} onClick={()=>setMoreResults(!moreResults)}>
          {moreResults?'Show fewer options':'Explore other programs'} <ChevronDown size={17} aria-hidden/>
        </button>}
        {(!compare||moreResults)&&<>
        <div className="familyCounts">
          <strong role="status">{remaining.length} {compare?'other options':remaining.length===1?'program':'programs'}</strong>
          {(relevant>0||guardedOnly)&&<button aria-pressed={guardedOnly} onClick={()=>limit(!guardedOnly)}>
            {guardedOnly?'Show all results':'Check with agency ('+relevant+')'}
          </button>}
        </div>
        {!guardedOnly&&!!results.length&&<Reminders rows={results} open={m=>{
          pointer.current='[data-pointer="'+m.id+'"]'
          select(m)
          focus()
        }}/>}
        {!!remaining.length&&(compare||featured)&&<h3 className="moreTitle">Also worth exploring</h3>}
        {guardedOnly&&<p className="federalFine">These programs need an agency check. Your role does not change their order.</p>}
        </>}
      </>}
      {compare&&!moreResults?null:!results.length?<div className="recoverSearch">
        <p>Try fewer words or another need. You may still have options.</p>
        <button onClick={()=>{choose('all');clearQuery()}}>Browse all federal programs</button>
      </div>:<FederalList key={[need,audience,guardedOnly].join('-')} matches={remaining} initial={shown.current} secondary={compare||!!featured}
        select={m=>{
          shown.current=Math.max(3,root.current?.querySelectorAll('[data-program]').length??batch)
          select(m)
          focus()
        }} compact={compact} expand={expand}/>}
      {!compact&&(!compare||moreResults)&&<p className="federalFine">Of {families.length} programs, {families.length-guarded} support guided discovery. For the other {guarded}, we show what to confirm with the agency.</p>}
    </>}
  </section>
}
