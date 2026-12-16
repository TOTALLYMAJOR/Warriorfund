'use client'

import {useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ChevronDown,Clock3,LockKeyhole} from 'lucide-react'
import catalog from '../lib/federal-catalog.generated.json'
import {CaseStep,Examples,OutcomeChoices} from './FederalExamples'
import {exampleFor} from '../lib/federal-examples.mjs'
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

function UrgentLinks(){
  return <aside aria-label="Urgent help in the US" className="urgentLinks">
    <a href="tel:911">Emergency · 911</a>
    <a href="tel:988">Crisis · 988, press 1</a>
    <a href="tel:8774243838">Housing · 877-424-3838</a>
  </aside>
}

function ByNeed({choose,notice,show}:{choose:(key:string)=>void,notice:()=>void,show:(label:string)=>void}){
  return <>
    <UrgentLinks/>
    <h2 tabIndex={-1}>What would help right now?</h2>
    <p className="finderPrivacy"><LockKeyhole size={15} aria-hidden/> Choices stay on this page. Leave out personal details.</p>
    <Examples show={show}/>
    <div className="guideTopics federalTopics">{needs.map(n=>
      <button key={n.id} data-topic={n.id} className={'tone'+n.art%4} onClick={()=>choose(n.id)}>
        <Illustration id={n.id}/>
        <span><strong>{n.label}</strong>{n.hint}</span>
        <ArrowRight aria-hidden size={17}/>
      </button>
    )}</div>
    <div className="federalAll">
      <button className="btn" onClick={()=>choose('all')}>Browse all {families.length} programs <ArrowRight aria-hidden/></button>
      <button onClick={notice}>I received a VA decision or bill <ArrowRight size={16} aria-hidden/></button>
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
  const [need,setNeed]=useState('')
  const [guardedOnly,limit]=useState(false)
  const [selected,select]=useState<Match>()
  const shown=useRef(batch)
  const root=useRef<HTMLElement>(null)
  const topic=needs.find(n=>n.id===need)
  const searching=!!query.trim()
  const results=need||audience||guardedOnly?matchFamilies(families,{query,need:topic?.id,audience,guardedOnly}):hits
  const first=searching&&hits.length?index.get(hits[0].id):null
  const sample=searching&&!compact&&!guardedOnly&&first?.priority!=='Immediate'?exampleFor(query):undefined
  const featured=sample&&results[0]?.id===sample.programs[0]&&!index.get(sample.programs[0])?.warning?sample:undefined
  const work=featured?.id==='care-at-home'
  const situation=!searching?topic?.id:work?'caregiver':
    !compact&&results[0]?.id==='P12'&&results.some(m=>m.id==='B01')?'survivor':undefined
  const group=situation?outcomesByNeed[situation]:undefined
  const ids=work?['C07','M66','M57']:group?.ids??[]
  const choices=ids.flatMap(id=>results.filter(m=>m.id===id&&!index.get(id)?.warning))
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
    setNeed(need)
    limit(false)
    focus()
  }
  return <section className="federal" ref={root} aria-label="Federal benefits">
    {selected?<FederalDetail plan={plan} family={index.get(selected.id)!} match={selected} asOf={catalog.asOf}
      preferred={featured?.id==='care-at-home'&&selected.id==='C07'}
      back={()=>{select(undefined);focus('[data-program="'+selected.id+'"]')}}/>:
    !searching&&!need?<ByNeed choose={choose} notice={notice} show={show}/>:<>
      {searching&&first?.priority==='Immediate'&&!compact&&<Contact family={first}/>}
      {(!compact&&!searching)&&<button className="backResults" onClick={()=>choose('')}><ArrowLeft size={17} aria-hidden/> All needs</button>}
      {searching&&!compact&&<button className="editSearch" onClick={()=>document.querySelector<HTMLInputElement>('.search input')?.focus()}>Edit search · “{query.trim()}”</button>}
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
        <details className="matchFilters" open={!searching&&!compare}>
          <summary>Refine results{audience?' · '+audiences.find(a=>a.id===audience)?.label:''}</summary>
          <div className="finderFilters">
          <label className="federalSelect">What do you need?
            <select value={topic?.id??''} onChange={e=>setNeed(e.target.value||'all')}>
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
        <p className="federalFine">Your role brings relevant options forward. Only the agency can decide eligibility.</p>
        </details>
        <div className="familyCounts">
          <strong role="status">{remaining.length} {compare?'other options':remaining.length===1?'program':'programs'}</strong>
          {(relevant>0||guardedOnly)&&<button aria-pressed={guardedOnly} onClick={()=>limit(!guardedOnly)}>
            {guardedOnly?'Show all results':'Check with agency ('+relevant+')'}
          </button>}
        </div>
        {guardedOnly&&<p className="federalFine">These programs need an agency check. Your role does not change their order.</p>}
      </>}
      {!results.length?<div className="recoverSearch">
        <p>Try fewer words or another need. You may still have options.</p>
        <button onClick={()=>{choose('all');clearQuery()}}>Browse all federal programs</button>
      </div>:<FederalList key={[need,audience,guardedOnly].join('-')} matches={remaining} initial={shown.current} secondary={compare||!!featured}
        select={m=>{
          shown.current=Math.max(batch,root.current?.querySelectorAll('[data-program]').length??batch)
          select(m)
          focus()
        }} compact={compact} expand={expand}/>}
      {!compact&&<p className="federalFine">Of {families.length} programs, {families.length-guarded} support guided discovery. For the other {guarded}, we show what to confirm with the agency.</p>}
    </>}
  </section>
}
