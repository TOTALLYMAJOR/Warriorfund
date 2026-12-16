'use client'

import { useState, useRef, type ReactNode } from 'react'
import { Download, Printer } from 'lucide-react'
import { reminder, reviewDate, compareBill, inventory } from '../../../lib/tour'
import type { Topic } from '../topics'
import useLocalDay from '../../useLocalDay'
import s from '../tour.module.css'

type Row = [string, string]
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usd = (cents: number) => dollars.format(cents / 100)
const date = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US',
  { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

function Report({ title, rows, summary, children }: {
  title: string, rows: Row[], summary: string, children?: ReactNode
}) {
  function download() {
    const text = ['Fictional example', title, '', ...rows.map(row => row.join(' — ')), '', summary].join('\n')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = title.toLowerCase().replaceAll(' ', '-') + '.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section id="sample-result" tabIndex={-1} className={'panel stack ' + s.report}>
    <ResultJump back />
    <p className="eyebrow">Sample report</p>
    <h2>{title}</h2>
    <div aria-live="polite" aria-atomic="true">
      <dl>{rows.map(([label, value]) =>
        <div className={s.row} key={label}><dt>{label}</dt><dd><strong>{value}</strong></dd></div>
      )}</dl>
      <p className="notice mt-4">{summary}</p>
    </div>
    {children}
    <div className="actions">
      <button type="button" className="btn" onClick={download}><Download size={18} aria-hidden /> Download report</button>
      <button type="button" className="btn secondary" onClick={() => window.print()}><Printer size={18} aria-hidden /> Print</button>
    </div>
  </section>
}

function RecordPanel({ title, children }: { title: string, children: ReactNode }) {
  return <section id="sample-inputs" tabIndex={-1} className={'panel stack ' + s.noPrint}>
    <h2>{title}</h2>{children}
    <ResultJump />
  </section>
}

function ResultJump({back = false}: {back?: boolean}) {
  function jump() {
    const target = document.getElementById(back ? 'sample-inputs' : 'sample-result')
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:'start'})
  }
  return <button type="button" className={back ? 'resultJump btn secondary' : 'resultJump btn'} onClick={jump}>
    {back ? 'Back to inputs' : 'View result'} <span aria-hidden>{back ? '↑' : '↓'}</span>
  </button>
}

function Check({ label, checked, onChange }: { label: string, checked: boolean, onChange: (checked: boolean) => void }) {
  return <label className={s.check}><input type="checkbox" checked={checked}
    onChange={e => onChange(e.target.checked)} />{label}</label>
}

function useFollowUp(action: string) {
  const today=useLocalDay()
  const [due, setDue] = useState('2026-12-31')
  const [lead, setLead] = useState('3')
  const [task, setTask] = useState<ReturnType<typeof reminder>>(null)
  const [done, setDone] = useState(false)
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const draft = reminder(due, Number(lead))
  const changed = task && (draft?.due !== task.due || draft.lead !== task.lead)
  const rows: Row[] = [['Task', task ? action : 'No follow-up yet']]
  if (task) rows.push(['Task status', done ? 'Complete' : 'Open'], ['Calendar follow-up', date(task.due)])
  if (task && !done) rows.push(['One reminder', date(task.alert)])
  if (task && !done && task.alert < today) rows.push(['Timing','This sample reminder is in the past on your device.'])
  return {
    rows,
    edit: task && <div className={s.noPrint}>
      {changed && <p role="status">The report keeps the previous date until you update the task.</p>}
      <Check label="Mark follow-up complete" checked={done} onChange={setDone} />
      <button type="button" className={s.text} onClick={() => input.current?.focus()}>Edit follow-up date</button>
    </div>,
    form: <form className="stack" noValidate onSubmit={event => {
        event.preventDefault()
        setError(!draft)
        if (draft) {
          setTask(draft)
          if (changed) setDone(false)
        }
        else input.current?.focus()
      }}>
        <h3>{action}</h3>
        <p>The fictional record starts on {date(reviewDate)}. No official deadline or real notification is created.</p>
        <label>Follow-up date<input type="date" min={reviewDate} ref={input} value={due} required aria-invalid={error}
          aria-describedby={error ? 'date-error' : undefined}
          onChange={event => {setDue(event.target.value); setError(false)}} /></label>
        <label>Remind me<select value={lead} onChange={event => {setLead(event.target.value); setError(false)}}>
          {[0,1,3,7,14,30].map(n => <option key={n} value={n}>{n === 0 ? 'On the day' : n === 1 ? '1 day before' : n + ' days before'}</option>)}
        </select></label>
        {error && <p id="date-error" role="alert">Choose a valid date and lead time. Both dates must be on or after {date(reviewDate)}.</p>}
        <button className="btn" type="submit">{done && changed ? 'Reopen with new date' : task ? 'Update task' : 'Create task'}</button>
      </form>
  }
}

function Claims() {
  const [invoice, setInvoice] = useState(false)
  const [receipt, setReceipt] = useState(false)
  const [reply, setReply] = useState(false)
  const [call, setCall] = useState(true)
  const follow = useFollowUp('Check R-104 reimbursement status')
  const gaps = [!invoice && 'Link the invoice.', !call && 'Log the call.', !receipt && 'Find proof of delivery.', !reply && 'Request a written reply.'].filter(Boolean)
  return <>
    <RecordPanel title="Equipment reimbursement">
      <p>Case R-104 · Invoice mailed to the equipment office on Dec 4, 2026. The caregiver called on Dec 8.</p>
      <fieldset>
        <legend>What evidence do you have?</legend>
        <Check label="Link sample invoice" checked={invoice} onChange={setInvoice} />
        <Check label="Call logged" checked={call} onChange={setCall} />
        <Check label="Delivery receipt available" checked={receipt} onChange={setReceipt} />
        <Check label="Written reply received" checked={reply} onChange={setReply} />
      </fieldset>
      {follow.form}
    </RecordPanel>
    <Report title="Reimbursement follow-up" rows={[
      ['R-104 · Dec 4, 2026', 'Mailed to equipment office'],
      ['Invoice', invoice ? 'Linked' : 'Missing attachment'],
      ['Dec 8 phone call', call ? 'Logged' : 'Not logged'],
      ['Delivery receipt', receipt ? 'Linked' : 'Missing'],
      ['Written reply', reply ? 'Received' : 'Pending'],
      ...follow.rows
    ]} summary={gaps.length ? gaps.join(' ') : 'Evidence complete. Review the reply before closing this matter.'}>
      {follow.edit}
    </Report>
  </>
}

function Matter({ grant }: { grant: boolean }) {
  const [linked, link] = useState(false)
  const [reply, receive] = useState(false)
  const document = grant ? 'project estimate' : 'lease copy'
  const contact = grant ? 'VA housing office' : 'legal clinic'
  const title = grant ? 'Home adaptation grant' : 'Lease repair inquiry'
  const boundary = grant ? 'No grant application, approval or award is implied.' : 'This record is for organization only. It provides no legal advice.'
  const follow = useFollowUp('Follow up with the ' + contact)
  return <>
    <RecordPanel title={title}>
      <p>{grant ? 'G-205 · Ramp project' : 'L-318 · Apartment repairs'} · Inquiry mailed to the {contact} on Dec 8, 2026.</p>
      <Check label={'Link sample ' + document} checked={linked} onChange={link} />
      <Check label="Written reply received" checked={reply} onChange={receive} />
      {follow.form}
    </RecordPanel>
    <Report title={title} rows={[
      ['Matter', grant ? 'G-205 · Ramp project' : 'L-318 · Apartment repairs'],
      ['Dec 8, 2026', 'Inquiry mailed to ' + contact],
      ['Evidence', (linked ? 'Linked ' : 'Missing ') + document],
      ['Written reply', reply ? 'Received' : 'Pending'],
      ...follow.rows
    ]} summary={(linked ? '' : 'Locate the ' + document + '. ') + (reply ? 'Review the reply. ' : 'Check for a response. ') + boundary}>
      {follow.edit}
    </Report>
  </>
}

const clinicResponses = { none: 'No contact yet', waiting: 'Waiting for a reply', received: 'Reply logged' }

function Medical() {
  const [review, setReview] = useState(false)
  const [notes, linkNotes] = useState(false)
  const [response, respond] = useState<keyof typeof clinicResponses>('none')
  const visit = useFollowUp('Review the medication list with the clinic')
  const [letter, linkLetter] = useState(false)
  const follow = useFollowUp('Contact clinic billing')
  const [match, setMatch] = useState(true)
  const [bill, setBill] = useState('360')
  const [share, setShare] = useState('240')
  const [paid, setPaid] = useState('60')
  const result = compareBill(bill, share, paid, match)
  return <>
    <RecordPanel title="Clinic visit · Dec 2, 2026">
      <div role="group" aria-label="What would you like to check?" className={s.switcher}>
        <button type="button" aria-pressed={!review} onClick={() => setReview(false)}>Compare the bill</button>
        <button type="button" aria-pressed={review} onClick={() => setReview(true)}>Review medications</button>
      </div>
      {review ? <>
        <p>Jordan brought a medication list to the clinic. Compare it with the visit summary, then record the clinic’s response.</p>
        <dl>
          <div className={s.row}><dt>Home list</dt><dd>Example A</dd></div>
          <div className={s.row}><dt>Visit summary</dt><dd>Example A and Example B</dd></div>
        </dl>
        <Check label="Link the sample visit summary" checked={notes} onChange={linkNotes} />
        <label>Clinic response
          <select value={response} onChange={event => respond(event.target.value as keyof typeof clinicResponses)}>
            {Object.entries(clinicResponses).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {visit.form}
      </> : <>
      <p>Compare the latest provider statement with the insurer’s explanation of benefits (EOB). Enter both amounts before subtracting your payment.</p>
      <Check label="Same service, provider, current version and payment basis" checked={match} onChange={setMatch} />
      <label>Provider request ($)<input inputMode="decimal" value={bill} onChange={e => setBill(e.target.value)} /></label>
      <label>EOB patient share ($)<input inputMode="decimal" value={share} onChange={e => setShare(e.target.value)} /></label>
      <label>Already paid ($)<input inputMode="decimal" value={paid} onChange={e => setPaid(e.target.value)} /></label>
      <Check label="Link the Dec 8 billing letter to accident A-207" checked={letter} onChange={linkLetter} />
      {follow.form}
      </>}
    </RecordPanel>
    {review ? <Report title="Medication list review" rows={[
      ['Clinic visit', 'Dec 2, 2026 · Accident A-207'],
      ['Visit summary', notes ? 'Linked' : 'Missing'],
      ['Difference', 'Example B appears only on the visit summary.'],
      ['Clinic response', clinicResponses[response]],
      ...visit.rows
    ]} summary={(notes ? '' : 'Link the visit summary. ') + (response === 'received'
      ? 'Keep the reply with the visit records.'
      : response === 'waiting' ? 'Follow up if the clinic has not responded.' : 'Ask the clinic to explain the difference.') +
      ' This fictional record gives no medication instructions.'}>{visit.edit}</Report>
    : result ? <Report title="Clinic billing question" rows={[
      ['Provider request', usd(result.provider + Math.round(Number(paid) * 100))],
      ['EOB patient share', usd(result.insurer + Math.round(Number(paid) * 100))],
      ['Payment applied to each', usd(Math.round(Number(paid) * 100))],
      ['Provider after payment', usd(result.provider)],
      ['EOB after payment', usd(result.insurer)],
      ['Difference to review', usd(result.difference)],
      ['Accident A-207', 'Dec 2, 2026 · Clinic visit'],
      ['Dec 8 billing letter', letter ? 'Linked' : 'Missing'],
      ...follow.rows
    ]} summary={(result.credit ? 'Check for a possible credit. ' : '') +
      (result.difference ? 'Ask billing why the two records differ by ' + usd(result.difference) + ' and whether the payment was posted.' : 'Ask billing to confirm the payment was posted.') +
      ' This example cannot determine the final amount owed.'}>{follow.edit}</Report>
    : <section id="sample-result" tabIndex={-1} className="panel stack" role="status"><ResultJump back /><h2>Comparison on hold</h2>
      <p>{match ? 'Use nonnegative dollar amounts with up to eight digits and two decimals. Only enter zero if you know the amount is zero.' : 'Match the service, provider, version and payment basis before comparing records.'}</p>
    </section>}
  </>
}

function Property() {
  const follow = useFollowUp('Back up inventory and chair receipt')
  const [linked, setLinked] = useState(false)
  const { items, total, missing } = inventory(linked)
  return <>
    <RecordPanel title="Living room inventory">
      <p>{linked ? 'The chair has a receipt.' : 'The chair needs a receipt.'} A photo is already linked to the lamp.</p>
      <Check label="Link sample chair receipt" checked={linked} onChange={setLinked} />
      <p>Keep a separate offline copy of your inventory. <a href="/privacy">Try the backup example</a></p>
      {follow.form}
    </RecordPanel>
    <Report title="Living room inventory" rows={[
      ...items.map(item => [item.name, usd(item.cents) + ' · ' + item.proof] as Row),
      ['Items missing proof', String(missing)], ['Purchase cost', usd(total)], ...follow.rows
    ]} summary={(missing ? 'Locate the chair receipt.' : 'Each item has supporting evidence.') +
      ' Purchase cost is separate from replacement quotes and any insurance recovery.'}>{follow.edit}</Report>
  </>
}

function Household() {
  const [adult, setAdult] = useState('Alex')
  return <>
    <RecordPanel title="Service dog appointment">
      <p>Maple has one visit scheduled under Pets. Choose who will take Maple to the clinic.</p>
      <label>Responsible adult<select value={adult} onChange={e => setAdult(e.target.value)}>
        <option>Alex</option><option>Jordan</option>
      </select></label>
      <p className="assignment" key={adult}>{adult} takes Maple to the clinic on Dec 15 at 10 a.m.</p>
      <p>Other assignments stay the same.</p>
    </RecordPanel>
    <Report title="Household calendar" rows={[
      ['Mon, Dec 14 · Health', 'Medication list review · Jordan'],
      ['Tue, Dec 15 · Pets', 'Maple’s visit at 10 a.m. · ' + adult],
      ['Thu, Dec 17 · Property', 'Back up inventory · Alex'],
      ['Fri, Dec 18 · Follow-up', 'Call the clinic · Jordan']
    ]} summary="Week of December 14, 2026. Reassigning the visit updates one calendar entry. No invitations are sent." />
  </>
}

const demos = { claims: Claims, medical: Medical, property: Property, household: Household,
  legal: () => <Matter grant={false} />, grants: () => <Matter grant /> }

export default function Demo({ topic }: { topic: Topic }) {
  const Component = demos[topic]
  const [version, reset] = useState(0)
  return <>
    <div className={s.grid + ' sampleGrid'}><Component key={version} /></div>
    <button className={s.text + ' ' + s.noPrint + ' mb-6'} onClick={() => reset(version + 1)}>Reset example</button>
  </>
}
