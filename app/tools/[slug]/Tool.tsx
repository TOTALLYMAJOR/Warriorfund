'use client'
import {landOn} from '../../landing'

import {useEffect, useState} from 'react'
import {Download, Printer, RotateCcw, ChevronDown, List, ArrowLeft, ArrowRight, LayoutGrid, X, ArrowDown, ArrowUp, ExternalLink, Check, CalendarDays, CircleDashed, Coins, ClipboardList, Wrench} from 'lucide-react'
import Ridgeline from '../../Ridgeline'
import ProgramHelp from '../../ProgramHelp'
import {useResults} from '../../VisitEstimates'
import {entries} from '../../../lib/discovery.mjs'
import ActionPlan,{addTask,type Task} from '../../ActionPlan'
import {Picks,bundles} from '../../FederalFinder'
import Miniature from '../../Miniature'
import GrantGuide from '../../Housing'
import {ToolGuide} from '../../NeedGuide'
import useLocalDay from '../../useLocalDay'
import {guides, topics, type Slug} from '../../../lib/benefitsData'
import {compare, money, validDate} from '../../../lib/benefits.mjs'
import {download} from '../../../lib/benefitsDownload'

const example = ['48500','52750','8500','18000']
// Client-only, same-tab handoff for a cancelled support visit. Never persisted.
let supportReturn: {inputs: string[], confirmed: boolean} | undefined
const labels = ['Quote A','Quote B','Available cash','Confirmed assistance']
const usd = (cents: number) => (cents / 100).toLocaleString('en-US', {
  style:'currency', currency:'USD', minimumFractionDigits:cents % 100 ? 2 : 0
})
const reviewTopics = ['care','housing','auto','insurance','adaptive-sports','family'] as const
const reviewed = 'Guidance reviewed December 16, 2026. No benefit rates applied. The policy period for your situation has not been verified.'
const statementLabels = ['Recorded savings','Estimated equipment cost']
const art = {
  housing:[0,'home adaptation'],auto:[1,'vehicle assistance'],insurance:[2,'life insurance'],
  'adaptive-sports':[3,'adaptive sports'],purchase:[4,'accessible vehicle'],care:[5,'VA health care'],
  family:[6,'caregiver support'],statement:[7,'count on'],review:[8,'follow up']
} as const
const statementIcons=[Coins,ClipboardList,CircleDashed,Wrench]

export default function Tool({slug}: {slug: Slug}) {
  const {previous}=useResults()
  const returning = slug === 'purchase' ? supportReturn : undefined
  const [inputs, setInputs] = useState(returning?.inputs ?? (slug === 'statement' ? ['8500','12500'] : example))
  const [confirmed,setConfirmed] = useState(returning?.confirmed ?? true)
  useEffect(() => {
    supportReturn = undefined
    if (slug !== 'purchase') return
    function onClick(event: MouseEvent) {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (link?.origin === location.origin && link.pathname === '/support' && !link.target) {
        supportReturn = {inputs, confirmed}
      }
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [slug, inputs, confirmed])
  const [choice,setChoice] = useState(0)
  const [selections,setSelections] = useState<Record<number,number[]>>({})
  const checked = selections[choice] ?? []
  function setChecked(next:number[]) {
    setSelections(previous=>({...previous,[choice]:next}))
  }
  const [day,setDay] = useState('2027-01-15')
  const today=useLocalDay(slug==='review')
  const [title,intro] = topics[slug]
  const [index,accent]=art[slug]
  const [before,after]=title.split(accent)
  const [, ,source, url] = topics[slug === 'review' ? reviewTopics[choice] : slug]
  const [a,b,c,d] = inputs
  const purchase = slug === 'purchase'
  const statement = slug === 'statement'
  const review = slug === 'review'
  const guide = slug !== 'purchase' && slug !== 'statement' && slug !== 'review' ? guides[slug] : null
  const comparison = compare(a,b,c,d,confirmed)
  const dateValid = validDate(day)
  const errors = inputs.map((value,i) => {
    if (!statement && i === 3 && !confirmed) return false
    const cents = money(value)
    return cents === null || (purchase && i < 2 && !cents)
  })
  const invalid = purchase ? comparison.invalid : statement ? errors.some(Boolean) : review && !dateValid
  const [tasks,update]=useState<Task[]>([])
  const missing = guide?.checks.filter((_,i) => !checked.includes(i)).map(row=>row[1]) ?? []
  const fieldLabels = statement ? statementLabels : labels
  let headline = ''
  let rows: string[][] = []
  let details: string[] = []
  let answer = ''
  let limitation = ''
  if (purchase) {
    headline = 'Your comparison'
    if (!invalid) {
      rows = [['Price difference', usd(comparison.difference!)]]
      if (comparison.gaps) {
        const [first,second] = comparison.gaps
        rows.push(['Funding gap A', usd(first)], ['Funding gap B',usd(second)])
        answer = first === second ? 'Both quotes have the same funding gap.' :
          'Quote ' + (first < second ? 'A' : 'B') + ' needs ' + usd(Math.abs(first-second)) + ' less funding.'
      } else {
        answer = 'Assistance needs confirmation. Both funding gaps are on hold.'
      }
      details = labels.map((label,i) => label + ' — ' + (!confirmed && i === 3 ? 'unknown' : usd(money(inputs[i])!)))
    }
    limitation = 'Do both quotes include the same equipment, installation, taxes and fees? Confirm approval before buying. Future benefits cannot count as available cash.'
  } else if (statement) {
    headline = 'Planning statement'
    if (!invalid) {
      rows = [['Recorded savings',usd(money(a)!)],['Estimated cost',usd(money(b)!)],['Vehicle assistance','Unconfirmed'],['Equipment fitting','Service to arrange']]
      answer = 'Check the estimate with the seller and the assistance decision with VA.'
    }
    limitation = 'Keep savings, estimates and services separate. This personal example has no entitlement total.'
  } else if (review) {
    headline = 'Personal review'
    if (dateValid) {
      rows = [['Review date',new Date(day + 'T12:00:00Z').toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})]]
      answer = (day<today?'This date has passed. Choose a new date for a future follow-up. ':'')+'Review ' + source + '. Check for updates and confirm the next step with the agency.'
    }
    limitation = 'You chose this date. Check official deadlines now. No alert or calendar entry will be created.'
  } else if (guide) {
    headline = 'Your next steps'
    answer = guide.choices[choice][1]
    details = [guide.choices[choice][0], ...checked.map(i=>'Checked — ' + guide.checks[i][0])]
    limitation = guide.hold
  }
  const actions = guide && !missing.length ? ['Your checklist is complete. Confirm the details with VA.'] : missing
  const summary = [title,'Independent planning example • No eligibility decision',...details,
    '',headline, ...rows.map(row => row.join(' — ')),answer,...actions,limitation,'',reviewed,source,url]
  function reset() {
    setInputs(statement ? ['8500','12500'] : example)
    setConfirmed(true)
    setChoice(0)
    setSelections({})
    setDay('2027-01-15')
  }

  const Records=slug==='housing'?'details':'div'
  const sections=[
    ...(slug==='housing'||slug==='auto'?[[slug==='auto'?'vehicle-question':'housing-question','Questions']]:[]),
    ['inputs',guide?(slug==='housing'?'Grant records checklist':'Preparation checklist'):review?'Review date':purchase?'Vehicle quotes':'Amounts'],
    ['result',slug==='housing'?'Checklist result':'Result'],
    ...(!invalid&&actions.length?[['follow-up','Next steps']]:[]),
    ['tool-source','Official guidance'],
    ...(bundles[slug]?[['tool-ideas','Other benefits']]:[])
  ]
  return <div className={'tone'+index%4}>
    <header className="toolIntro">
      <Ridgeline scene={slug==='housing'?'home':slug==='auto'||slug==='purchase'?'van':
        slug==='family'||slug==='care'?'care':'letter'}/>
      <div className="wrap relative">
        <div className="toolLinks print:hidden">
          {previous?<a href={previous.path} data-return-results=""><ArrowLeft size={17} aria-hidden/>Back to my results</a>:
            <a href="/tools"><ArrowLeft size={17} aria-hidden/>All tools</a>}
          <button popoverTarget="switch-tools"><LayoutGrid size={17} aria-hidden/>Switch tools</button>
        </div>
        <div className="toolArt"><Miniature index={index}/></div>
        <h1>{before}{after!==undefined&&<><em className={statement?'whitespace-nowrap':undefined}>{accent}</em>{after}</>}</h1>
        <p>{intro} Free, no account required.</p>
      </div>
    </header>
    <div id="switch-tools" popover="auto" className="toolSwitcher print:hidden">
      <div className="flex items-center justify-between">
        <strong>Switch tools</strong>
        <button popoverTarget="switch-tools" popoverTargetAction="hide" aria-label="Close tool list"><X aria-hidden size={20}/></button>
      </div>
      <p>Switching tools may discard unsaved answers.</p>
      <nav aria-label="Other tools">
        {entries.filter(([id])=>id!==slug).map(([id,label])=>
          <a key={id} href={'/tools/'+id}>{label}<ArrowRight size={16} aria-hidden/></a>)}
      </nav>
    </div>
    <nav className="wrap toolSections print:hidden" aria-label="In this tool">
      <details>
        <summary><List size={19} aria-hidden/>In this tool <ChevronDown size={17} aria-hidden/></summary>
        <div>{sections.map(([id,label])=><a key={id} href={'#'+id} onClick={event=>{
          if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
          const target=document.getElementById(id)
          if(!target)return
          event.preventDefault()
          event.currentTarget.closest('details')!.open=false
          const records=target.closest('details')
          if(records)records.open=true
          landOn(target,{preventScroll:true})
          target.scrollIntoView({block:'start'})
        }}>{label}<ArrowDown size={16} aria-hidden/></a>)}</div>
      </details>
      {previous&&<a href="/tools">All tools <ArrowRight size={16} aria-hidden/></a>}
    </nav>
    <div className="wrap section planning">
    {(slug==='housing'||slug==='auto')&&<GrantGuide auto={slug==='auto'}/>}
    <ToolGuide slug={slug}/>
    <Records className={slug==='housing'?'toolRecords mt-6':'toolRecords contents'}>
    {slug==='housing'&&<summary className="cursor-pointer py-3 font-bold">Check prior housing grant records</summary>}
    <div className="split mt-8 items-start">
      <section className="panel stack inputs" id="inputs" tabIndex={-1} aria-label="Planning inputs">
        <div className="stage"><p className="eyebrow">{guide ? 'Preparation checklist' : 'Editable example'}</p>
          {guide&&<span className="tally">{checked.length} of {guide.checks.length} checked</span>}
        </div>
        {guide&&<div className="track" aria-hidden="true">{guide.checks.map((_,i)=><span key={i} className={i<checked.length?'filled':''}/>)}</div>}
        {(purchase || statement) && <>
          <h2>{purchase ? 'Compare quotes' : 'Sample vehicle plan'}</h2>
          <p className="muted" id="amount-help">Enter US dollars up to $1,000,000 without commas. Use 0 for a known zero{purchase ? ' in cash or assistance' : ''}.</p>
          <div className="amountFields">
            {fieldLabels.map((label,i) => <div key={label} className="min-w-0">
              <label htmlFor={'amount-'+i} className="block font-semibold">{label}</label>
              <div className="relative mt-2">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" aria-hidden>$</span>
                <input id={'amount-'+i} type="text" inputMode="decimal" value={inputs[i]} disabled={i===3 && !confirmed}
                  className="w-full disabled:opacity-50" style={{paddingLeft:'1.8rem'}} autoComplete="off"
                  aria-invalid={errors[i]} aria-describedby={errors[i] ? 'amount-help error-'+i : 'amount-help'}
                  onChange={e => setInputs(inputs.map((value,j) => i===j ? e.target.value : value))}/>
              </div>
              {errors[i] && <p className="mt-1 text-sm text-red-800" id={'error-'+i}>{inputs[i].includes(',') ? 'Remove commas. For example, enter 48500 for $48,500.' :
                Number(inputs[i])>1000000 ? 'Enter $1,000,000 or less, without commas.' :
                (purchase && i<2 ? 'Enter a positive price' : 'Enter zero or more')+' with up to two decimal places.'}</p>}
            </div>)}
          </div>
          {purchase && <label className="flex items-start gap-3 py-2">
            <input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
            <span>Assistance is confirmed for both quotes.<small className="muted block mt-1">Clear this if assistance is uncertain or only covers one quote.</small></span>
          </label>}
        </>}
        {guide && <>
          <label htmlFor="topic" className="font-semibold">{guide.label}</label>
          <select id="topic" aria-describedby="scenario-hint" value={choice} onChange={e=>setChoice(Number(e.target.value))}>
            {guide.choices.map(([name],i)=><option key={name} value={i}>{name}</option>)}
          </select>
          <small id="scenario-hint" className="muted">Each option keeps its own checks here. Reset clears all options.</small>
          <fieldset className="grid gap-3">
            <legend className="mb-2 font-semibold">What have you confirmed?</legend>
            {guide.checks.map(([label],i) => <label key={label} className="flex items-start gap-3 py-2">
              <input type="checkbox" checked={checked.includes(i)} onChange={e=>setChecked(e.target.checked ? [...checked,i] : checked.filter(j=>j!==i))}/>
              <span>{label}</span>
            </label>)}
          </fieldset>
        </>}
        {review && <>
          <label htmlFor="review-topic">Topic to revisit</label>
          <select id="review-topic" value={choice} onChange={e=>setChoice(Number(e.target.value))}>
            {reviewTopics.map((topic,i)=><option key={topic} value={i}>{topics[topic][2]}</option>)}
          </select>
          <label htmlFor="review-date">Personal review date</label>
          <input type="date" id="review-date" min="0001-01-01" max="9999-12-31" autoComplete="off" value={day} onChange={e=>setDay(e.target.value)} aria-invalid={!dateValid}/>
        </>}
        <div className="actions print:hidden">
          <a href="#result" className="btn jump" onClick={event=>{
            const field=event.currentTarget.closest('section')?.querySelector<HTMLInputElement>('input[aria-invalid=true]')
            if(field){
              event.preventDefault()
              landOn(field,{preventScroll:true})
              field.scrollIntoView({block:'center'})
            }else if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
              landOn(document.getElementById('result'),{preventScroll:true})
            }
          }}>{invalid?<>Fix entry <ArrowUp size={17} aria-hidden/></>:<>View result <ArrowDown size={17} aria-hidden/></>}</a>
          <button type="button" className="btn secondary" onClick={reset}><RotateCcw size={17} aria-hidden/>{guide ? 'Reset checklist' : 'Reset example'}</button>
        </div>
        <p className="muted text-sm">Changes stay in this tab. Reload to clear them. <a href="/privacy">How privacy works</a></p>
      </section>
      <section className="panel stack outcome" id="result" tabIndex={-1} aria-label="Planning result">
        <div className="stage"><p className="eyebrow">Free result</p>
          <a href="#inputs" className="jump" onClick={event=>{
            if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)
              landOn(document.getElementById('inputs'),{preventScroll:true})
          }}>Edit <ArrowUp size={16} aria-hidden/></a>
        </div>
        <h2>{headline}</h2>
        <div aria-live="polite" aria-atomic="true" className="stack">
          {invalid ? <p className="notice">{review ? 'Select a complete, valid calendar date.' : 'Check '+(fieldLabels[errors.findIndex(Boolean)]??'the amounts')+' to see your result.'}</p> : <>
            {rows.length > 0 && <dl className={review?'dateSheet':statement?'figures statement':'figures'}>
              {rows.map(([label,value],i)=>{
                const Icon=review ? CalendarDays : statement ? statementIcons[i] : null
                const gaps=purchase && comparison.gaps
                return <div key={label}>
                  <dt>{Icon&&<Icon size={19} aria-hidden/>}{label}</dt>
                  <dd key={value}>{value}</dd>
                  {gaps&&i>0&&<span className="gapBar" aria-hidden="true"><span style={{transform:'scaleX('+gaps[i-1]/Math.max(1,...gaps)+')'}}/></span>}
                </div>
              })}
            </dl>}
            <p className={'notice'+((purchase&&!confirmed)||(review&&day<today)?' hold':'')} key={answer}>{answer}</p>
            {actions.length > 0 && <ul id="follow-up" tabIndex={-1} aria-label="Next steps" className="nextSteps">{actions.map((item,i)=><li key={item}>{missing.length?<strong aria-hidden>{i+1}.</strong>:<Check aria-hidden size={18}/>}{item}</li>)}</ul>}
          </>}
        </div>
        <p>{limitation}</p>
        {!invalid && <div className="actions print:hidden">
          <button className="btn" onClick={()=>download(slug+'-summary',summary)}><Download size={17} aria-hidden/>Download free summary</button>
          <button className="btn secondary" onClick={()=>window.print()}><Printer size={17} aria-hidden/>Print</button>
        </div>}
        <div id="tool-source" tabIndex={-1} className="border-t border-slate-200 pt-4 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer">VA · {source} <ExternalLink size={15} className="inline" aria-hidden/><span className="sr-only"> (opens in a new tab)</span></a>
          <p className="muted mt-2">{reviewed} Confirm eligibility with VA.</p>
          <ProgramHelp key={url} topic={slug} name={source} url={url} context={'VA '+intro}/>
          <span className="hidden print:block break-all">{url}</span>
        </div>
      </section>
    </div>
    </Records>
    {bundles[slug]&&<section className="toolIdeas print:hidden">
      <h2 tabIndex={-1} id="tool-ideas">Other benefits to explore</h2>
      <Picks ids={bundles[slug]} plan={{items:tasks,save:task=>update(items=>addTask(items,task))}}/>
    </section>}
    {!!tasks.length&&<ActionPlan items={tasks} update={update} done={()=>landOn(document.getElementById('tool-ideas'))}/>}
    <div className="actions mt-6 print:hidden">
      {purchase && <a href="/tools/auto">Check vehicle timing</a>}
      {slug==='auto' && <a href="/tools/purchase">Compare vehicle quotes</a>}
      <a href="/software">Preview record keeping</a>
    </div>
    </div>
  </div>
}
