'use client'

import {useEffect, useState} from 'react'
import {Download, Printer, RotateCcw, ArrowLeft, ExternalLink} from 'lucide-react'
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
const reviewed = 'Guidance reviewed December 16, 2026. No benefit rates applied.'
const statementLabels = ['Recorded savings','Estimated equipment cost']

export default function Tool({slug}: {slug: Slug}) {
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
  const [checked,setChecked] = useState<number[]>([])
  const [day,setDay] = useState('2027-01-15')
  const [title,intro] = topics[slug]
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
      answer = 'Review ' + source + '. Check for updates and confirm the next step with the agency.'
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
    setChecked([])
    setDay('2027-01-15')
  }

  return <div className="wrap section">
    <a className="inline-flex items-center gap-2 print:hidden" href="/tools"><ArrowLeft size={17} aria-hidden/>All tools</a>
    <h1 className="mt-5 max-w-4xl">{title}</h1>
    <p className="muted mt-3 max-w-3xl">{intro} Free, no account required.</p>
    <div className="split mt-8 items-start">
      <section className="panel stack" aria-label="Planning inputs">
        <p className="eyebrow">{guide ? 'Preparation checklist' : 'Editable example'}</p>
        {(purchase || statement) && <>
          <h2>{purchase ? 'Compare quotes' : 'Sample vehicle plan'}</h2>
          <p className="muted" id="amount-help">Enter US dollars up to $1,000,000 without commas. Use 0 for a known zero{purchase ? ' in cash or assistance' : ''}.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {fieldLabels.map((label,i) => <div key={label} className="min-w-0">
              <label htmlFor={'amount-'+i} className="block font-semibold">{label}</label>
              <div className="relative mt-2">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" aria-hidden>$</span>
                <input id={'amount-'+i} type="text" inputMode="decimal" value={inputs[i]} disabled={i===3 && !confirmed}
                  className="w-full disabled:opacity-50" style={{paddingLeft:'1.8rem'}} autoComplete="off"
                  aria-invalid={errors[i]} aria-describedby={errors[i] ? 'amount-help error-'+i : 'amount-help'}
                  onChange={e => setInputs(inputs.map((value,j) => i===j ? e.target.value : value))}/>
              </div>
              {errors[i] && <p className="mt-1 text-sm text-red-800" id={'error-'+i}>{purchase && i<2 ? 'Enter a positive price' : 'Enter zero or more'} with up to two decimal places.</p>}
            </div>)}
          </div>
          {purchase && <label className="flex items-start gap-3 py-2">
            <input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
            <span>Assistance is confirmed for both quotes.<small className="muted block mt-1">Clear this if assistance is uncertain or only covers one quote.</small></span>
          </label>}
        </>}
        {guide && <>
          <label htmlFor="topic" className="font-semibold">{guide.label}</label>
          <select id="topic" value={choice} onChange={e=>{setChoice(Number(e.target.value));setChecked([])}}>
            {guide.choices.map(([name],i)=><option key={name} value={i}>{name}</option>)}
          </select>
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
          <button type="button" className="btn secondary" onClick={reset}><RotateCcw size={17} aria-hidden/>{guide ? 'Reset checklist' : 'Reset example'}</button>
        </div>
        <p className="muted text-sm">Changes stay in this tab. Reload to clear them. <a href="/privacy">How privacy works</a></p>
      </section>
      <section className="panel stack" aria-label="Planning result">
        <p className="eyebrow">Free result</p>
        <h2>{headline}</h2>
        <div aria-live="polite" aria-atomic="true" className="stack">
          {invalid ? <p className="notice">{review ? 'Select a complete, valid calendar date.' : 'Check the highlighted amounts to see your result.'}</p> : <>
            {rows.length > 0 && <dl className="divide-y divide-slate-200">
              {rows.map(([label,value])=><div key={label} className="flex items-baseline justify-between gap-2 flex-wrap py-3">
                <dt>{label}</dt><dd className="font-bold text-xl tabular-nums text-teal-800">{value}</dd>
              </div>)}
            </dl>}
            <p className="notice">{answer}</p>
            {actions.length > 0 && <ul className="list-disc pl-5 space-y-2">{actions.map(item=><li key={item}>{item}</li>)}</ul>}
          </>}
        </div>
        <p>{limitation}</p>
        {!invalid && <div className="actions print:hidden">
          <button className="btn" onClick={()=>download(slug+'-summary',summary)}><Download size={17} aria-hidden/>Download free summary</button>
          <button className="btn secondary" onClick={()=>window.print()}><Printer size={17} aria-hidden/>Print</button>
        </div>}
        <div className="border-t border-slate-200 pt-4 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer">VA · {source} <ExternalLink size={15} className="inline" aria-hidden/><span className="sr-only"> (opens in a new tab)</span></a>
          <p className="muted mt-2">{reviewed} Confirm eligibility with VA.</p>
          <span className="hidden print:block break-all">{url}</span>
        </div>
      </section>
    </div>
    <div className="actions mt-6 print:hidden">
      {purchase && <a href="/tools/auto">Check vehicle timing</a>}
      {slug==='auto' && <a href="/tools/purchase">Compare vehicle quotes</a>}
      <a href="/software">Preview record keeping</a>
    </div>
  </div>
}
