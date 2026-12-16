'use client'

import Link from 'next/link'
import Miniature from '../Miniature'
import {returnToExample,useLocalDemo} from '../Metrics'
import {useRef, useState} from 'react'
import {ArrowLeft, CheckCircle2, CircleDollarSign, Monitor} from 'lucide-react'

type State = 'draft'|'failed'|'pending'|'canceled'|'complete'
type Result = {state:State,cents:number}
const usd = (cents:number) => '$'+(cents/100).toFixed(2)
const statuses = {
  draft:'Review your selection', pending:'Checking order status', failed:'Test order failed',
  canceled:'Test order canceled', complete:'Test order complete'
}

export default function Order({kind}:{kind:'desktop'|'support'}) {
  const support = kind==='support'
  const local=useLocalDemo()
  const hosted=process.env.NEXT_PUBLIC_WF_HOSTED==='1'
  if(!local) return <div className="wrap section supporting stack">
    <p className="eyebrow">{hosted?'Private preview':'Read-only preview'}</p>
    <h1>{support?'Support development':'Desktop checkout'}</h1>
    <p>Payments and test orders are turned off for this review. All tools and examples are free to try.</p>
    {/* The read-only gateway serves full pages and strips router headers. */}
    <div className="actions"><a href="/tools" className="btn">Explore free tools</a>
      <a href="/software">See software examples</a></div>
  </div>
  return <LocalOrder kind={kind}/>
}

function LocalOrder({kind}:{kind:'desktop'|'support'}) {
  const support=kind==='support'
  const [selection,select] = useState('')
  const [custom,edit] = useState('')
  const [error,setError] = useState('')
  const [result,show] = useState<Result>()
  const [uncertain,check] = useState(false)
  const [busy,wait] = useState(false)
  const [disabled,disable] = useState(false)
  const id = useRef('')
  const amount = selection==='custom' ? custom : selection
  const cents = Math.round(Number(amount)*100)
  const state = result?.state
  const canceled = state==='canceled'
  const done = canceled || state==='complete'

  async function act(action:string) {
    if(busy) return
    setError('')
    if(action==='create' && support && (!/^\d{1,4}(\.\d{1,2})?$/.test(amount) || cents < 100 || cents > 100000)){
      setError('Choose an amount or enter $1 to $1,000 with up to two decimal places.')
      return
    }
    wait(true)
    try {
      if(!id.current) id.current=crypto.randomUUID()
      const response = await fetch('/api/orders',{method:'POST',referrerPolicy:'no-referrer',credentials:'omit',
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:id.current,action,
          ...(action==='create'?{kind,...(support?{cents}:{})}:{})})})
      if(response.status===503){
        disable(true)
        setError('Test checkout is unavailable. Free tools remain available.')
      } else if(response.status===404 && action==='status'){
        check(false)
        show(undefined)
        setError('No order was found. Review your selection again.')
      } else if(!response.ok) {
        check(true)
        setError('We couldn’t confirm the result. Check the status before trying again.')
      } else {
        show(await response.json())
        check(false)
      }
    } catch {
      check(true)
      setError('The local preview didn’t respond. Check the status before trying again.')
    } finally { wait(false) }
  }

  return <div className="wrap section supporting orderGuide">
    <Miniature records index={support ? 7 : 8} />
    <p className="eyebrow">Private preview · Simulation only</p>
    <h1>{support?'Support ':'Desktop '}<em>{support?'development':'checkout'}</em></h1>
    <p className="muted mb-8">Try a fictional order. No card, charge, receipt or license is involved.</p>
    <div className="split">
      <section className="panel stack">
        {support?<CircleDollarSign aria-hidden size={32}/>:<Monitor aria-hidden size={32}/>}
        <div role="status" aria-live="polite" aria-atomic="true">
          <h2>{uncertain?'Check order status':state?statuses[state]:support?'Choose a test amount':'Windows desktop software'}</h2>
          {result && <p className="my-3 text-2xl font-bold">{usd(result.cents)} USD · {support?'Voluntary support':'One-time purchase'}</p>}
          {busy && <p>Updating test order…</p>}
        </div>
        {!state && !uncertain && !disabled && <>
          {support?<fieldset className="stack">
            <legend className="mb-3">Optional, one-time business support in USD</legend>
            <div className="actions">
              {['5','10','20','custom'].map(a=><button key={a} type="button" aria-pressed={selection===a}
                className={'btn'+(selection===a?'':' secondary')} disabled={busy} onClick={()=>{select(a);setError('')}}>
                {selection===a && <CheckCircle2 aria-hidden size={18}/>}{a==='custom'?'Custom':'$'+a}
              </button>)}
            </div>
            {selection==='custom' && <label>Custom amount ($1 to $1,000)
              <input type="text" inputMode="decimal" autoComplete="off" value={custom} disabled={busy}
                onChange={e=>{edit(e.target.value);setError('')}} placeholder="15.00" />
            </label>}
          </fieldset>:<p>Proposed price <strong>$89.99 USD</strong>, once. Mobile pricing and licensing are undecided.</p>}
          <button className="btn" disabled={busy} onClick={()=>act('create')}>{support?'Review support':'Review test order'}</button>
        </>}
        {error && <p role="alert" className="notice">{error}</p>}
        {uncertain && !disabled && <button className="btn" disabled={busy} onClick={()=>act('status')}>Check status</button>}
        {!disabled && !uncertain && <>
          {state==='draft' && <>
            <p>This confirms a simulation only. No money changes hands.</p>
            <div className="actions">
              <button className="btn" disabled={busy} onClick={()=>act('complete')}>Confirm test {support?'support':'purchase'}</button>
              <button className="btn secondary" disabled={busy} onClick={()=>act('cancel')}>Cancel</button>
            </div>
            <details>
              <summary className="cursor-pointer py-3 font-semibold">Try other test outcomes</summary>
              <div className="actions">
                <button className="btn secondary" disabled={busy} onClick={()=>act('fail')}>Simulate failure</button>
                <button className="btn secondary" disabled={busy} onClick={()=>act('delay')}>Simulate delay</button>
              </div>
            </details>
          </>}
          {state==='failed' && <><p>No payment was attempted. Retry the same test order.</p>
            <button className="btn" disabled={busy} onClick={()=>act('retry')}>Retry</button></>}
          {state==='pending' && <><p>Wait for confirmation before retrying. Check again to finish the delayed simulation.</p>
            <button className="btn" disabled={busy} onClick={()=>act('reconcile')}>Check status</button></>}
          {done && <><p>{canceled?'Your selection was canceled.':'The simulation is complete.'} You have paid nothing.</p>
            <button className="btn secondary" onClick={()=>{show(undefined);id.current='';select('');edit('')}}>Start over</button></>}
        </>}
        <button type="button" className="btn secondary" onClick={returnToExample}><ArrowLeft aria-hidden size={18}/>Return to my example</button>
      </section>
      <aside className="stack">
        <div className="panel stack">
          <h2>{support?'Where support goes':'Before you decide'}</h2>
          {support?<><p>Voluntary support goes to the business developing this guide. It provides no software license, special access or preferential result. It is not a tax-deductible charitable gift.</p>
            <h3 className="text-xl font-semibold">Proposed company giving</h3><p>The business plans to dedicate 20% of revenue to organizations serving veterans. Recipients, the revenue calculation and terms are pending. This is separate from voluntary support.</p></>
            :<><p>Try the software tour before you decide. Review storage and backup choices separately from optional mobile features.</p>
              <p>Cancel at review. No purchase is available here. Real purchase, support and refund terms are pending.</p>
              <Link href="/software" className="underline">Explore the software</Link></>}
          <Link href="/privacy" className="underline">How privacy works</Link>
          <Link href="/tools" className="underline">Browse free tools</Link>
        </div>
      </aside>
    </div>
  </div>
}
