'use client'
import {landOn} from './landing'

import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Download,Printer} from 'lucide-react'
import {decide,estimate,summary,type Answers} from '../lib/decision'
import {housing} from '../lib/housing'
import {vehicle} from '../lib/vehicle'
import {schedule} from '../lib/vehicleSchedule.mjs'
import {published} from '../lib/financial.mjs'
import Disclosure from './Disclosure'
import ProgramHelp,{HousingTerms} from './ProgramHelp'
import {download} from '../lib/benefitsDownload'
import useLocalDay from './useLocalDay'
import styles from './housing.module.css'
import {SaveEstimate} from './VisitEstimates'

const dollars=(value:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value/100)

export default function GrantGuide({auto=false}:{auto?:boolean}){
  const policy=auto?vehicle:housing
  const topic=auto?'vehicle':'housing'
  const [answers,set]=useState<Answers>({})
  const [selection,select]=useState('')
  const [fields,edit]=useState<Answers>({})
  const [submitted,submit]=useState(false)
  const heading=useRef<HTMLHeadingElement>(null)
  const day=useLocalDay()
  const {history,question,programs}=decide(policy,answers)
  const selected=auto?programs[0]?.id??'':selection
  const program=programs.find(p=>p.id===selected)
  const result=program?estimate(policy,answers,selected,fields,day):undefined
  const choices=history.map(q=>q.title+' '+q.choices[answers[q.key]])
  const limit='Do not claim the same expense twice. VA decides eligibility and payment. Confirm before spending.'
  function move(next:Answers,id=''){
    set(next)
    select(id)
    edit({})
    submit(false)
    requestAnimationFrame(()=>{
      landOn(heading.current,{preventScroll:true})
      heading.current?.scrollIntoView({block:'start'})
    })
  }
  useEffect(()=>{
    const reset=(event:PageTransitionEvent)=>{if(event.persisted)window.location.reload()}
    window.addEventListener('pageshow',reset)
    return ()=>window.removeEventListener('pageshow',reset)
  },[])
  const last=history.at(-1)
  const canEnter=program&&!program.hold&&Object.keys(program.fields).length>0
  const figure=published(selected,day,answers)
  const plan=program&&result?summary(policy,program,canEnter&&!submitted?{hold:'Estimate not checked. Verify your figures with VA.'}:result):[]
  if(figure)plan.splice(1,0,'Published program figure · '+figure.text,figure.source)
  plan.push(limit)
  return <section id={topic+'-guide'} className={styles.guide} aria-labelledby={topic+'-question'}>
    <div className={styles.top}>
      <p className="eyebrow">{question?'Question '+(history.length+1):program?'Your '+topic+' plan':'Options to check'}</p>
      {last&&<button className={styles.restart} onClick={()=>move({})}>Start over</button>}
    </div>
    <h2 id={topic+'-question'} ref={heading} tabIndex={-1}>{question?.title??program?.name??'Here’s where to start'}</h2>
    {question?<div key={question.key} className={styles.flow}>
      <p>{question.hint??'Your answers stay on this page.'}</p>
      {question.key==='condition'&&<details><summary>Which vision or burn injuries count?</summary>
        <p>Permanent loss in both eyes, with corrected vision of 20/200 or worse in the better eye or a field of 20° or less there. Deep partial or full thickness burns must cause scarring and contractures that limit limb or trunk movement and prevent effective vehicle operation.</p>
      </details>}
      {question.key==='prior'&&<Disclosure id="V01"/>}
      {question.key==='need'&&published('H41',day)&&<div>
        <Disclosure id="H41"/>
        <Disclosure id="H42"/>
        <p>These are separate VA limits. Your project estimate comes later.</p>
        <HousingTerms/>
      </div>}
      {question.key==='grant'&&answers.home==='temp'&&<Disclosure id="H43"/>}
      {question.key==='tier'&&<Disclosure id="H46"/>}
      {question.key==='item'?<form className={styles.form} onSubmit={e=>{
        e.preventDefault()
        move({...answers,item:new FormData(e.currentTarget).get('equipment') as string})
      }}>
        <label>Equipment on your invoice
          <select required name="equipment" className="w-full min-w-0 mt-2 p-3 rounded-xl bg-white" defaultValue="">
            <option disabled value="">Choose one item</option>
            {Object.entries(question.choices).map(([key,label])=><option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <button className="btn">Continue</button>
      </form>:<div className={question.key==='uses'?styles.count:styles.list}>
        {Object.entries(question.choices).map(([key,label])=>
          <button className={styles.choice} key={key} data-answer={key} onClick={()=>move({...answers,[question.key]:key})}>
            {question.key==='grant'&&answers.home!=='temp'&&key!=='unknown'
              ?<span>{label}<Disclosure id={key==='sah'?'H41':'H42'}/></span>
              :label}{question.key!=='uses'&&<ArrowRight size={18} aria-hidden/>}
          </button>)}
      </div>}
    </div>:!program?<div className={styles.flow}>
      <p>Choose an option for steps and an estimate when the details are known.</p>
      <div className={styles.list}>{programs.map(p=>
        <button className={styles.choice} key={p.id} data-housing={p.id} onClick={()=>move(answers,p.id)}>
          <span><strong>{p.name}</strong><Disclosure id={p.id} answers={answers}/><small>{p.why}</small></span><ArrowRight size={18} aria-hidden/>
        </button>)}</div>
      <p>{limit}</p>
    </div>:result&&<div className={styles.flow}>
      <p>{program.why}</p>
      <Disclosure id={selected} answers={answers} detail/>
      {selected==='V03'&&canEnter&&day>=policy.from&&day<=policy.through&&
        <p>Published item limit · FY 2027 <b>{dollars((schedule as Record<string,Record<string,number>>)[answers.group][answers.item]*100)}</b> before depreciation and labor.</p>}
      {canEnter&&<form className={styles.form} autoComplete="off" onSubmit={e=>{
        e.preventDefault()
        submit(true)
        requestAnimationFrame(()=>landOn(document.getElementById(topic+'-result')))
      }}>
        <h3>{auto?'Estimate VA support':'Estimate my project'}</h3>
        <p>{auto?'Use the itemized invoice. Enter dollars without commas and hours as decimals. Count each cost only once.':'Use verified figures in US dollars without commas. Leave unknowns blank. Exclude costs another program covers.'}</p>
        {Object.entries(program.fields).map(([key,label])=>
          <label key={key}>{label}
            <input name={key} inputMode="decimal" maxLength={16} value={fields[key]??''} onChange={e=>{edit({...fields,[key]:e.target.value});submit(false)}}/>
          </label>)}
        <button className="btn" type="submit">Check estimate</button>
      </form>}
      {(!canEnter||submitted)&&<div id={topic+'-result'} className={styles.result} tabIndex={-1} role="status">
        {'hold' in result?<><h3>What to verify</h3><p>{result.hold}</p></>:<>
          <h3>Your estimated upper limit · FY 2027</h3>
          <strong>{dollars(result.amount)}</strong>
          {figure&&<p>Based on your entries. Published limit for comparison<br/>{figure.text}</p>}
          {result.gap!==null&&<p>Minimum project gap <b>{dollars(result.gap)}</b></p>}
          <p>VA may approve less.{selected==='V03'&&' VA payment for authorized equipment settles that charge with a registered provider.'}{selected==='H41'&&' Any debt payment goes toward the loan.'}</p>
          <details><summary>How this was calculated</summary>{result.lines.map(line=><p key={line}>{line}</p>)}</details>
          <SaveEstimate id={selected} cents={result.amount}/>
        </>}
      </div>}
      <h3>What to do next</h3>
      <ol>{program.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <a href={program.source} target="_blank" rel="noopener noreferrer">Open VA guidance <span className="sr-only">in a new tab</span>↗</a>
      <p>{limit}</p>
      <ProgramHelp key={selected} topic={selected} name={program.name} url={program.source} context="VA"/>
      <details><summary>Answers and sources</summary>
        {choices.map(line=><p key={line}>{line}</p>)}
        <p>{policy.version}</p>
        {Object.entries(policy.sources).map(([name,url])=><a href={url} key={name} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}
      </details>
      <div className="actions">
        <button className="btn" onClick={()=>download(topic+'-plan',plan)}><Download size={17} aria-hidden/>Download {topic} plan</button>
        <button className="btn secondary" onClick={()=>window.print()}><Printer size={17} aria-hidden/>Print {topic} plan</button>
      </div>
      <div className={styles.paper}>{plan.map((line,i)=><p key={i}>{line}</p>)}</div>
    </div>}
    {last&&<button className={styles.back} onClick={()=>{
      const next={...answers}
      if(auto||!program)delete next[last.key]
      move(next)
    }}><ArrowLeft size={17} aria-hidden/>{program&&!auto?'Back to options':'Back'}</button>}
  </section>
}
