'use client'

import {useState} from 'react'
import Miniature from '../Miniature'
import {Download, Printer} from 'lucide-react'
import {topics} from '../../lib/benefitsData'
import {download} from '../../lib/benefitsDownload'

const options = {
  purchase: 'Vehicle comparison',
  housing: 'Home adaptation checklist',
  'adaptive-sports': 'Adaptive sports pathway',
}

export default function Resources() {
  const [slug,setSlug] = useState<keyof typeof options>('purchase')
  const [title,intro,source,url] = topics[slug]
  const disclaimer = 'Independent educational resource. No VA affiliation, endorsement or eligibility decision.'
  const path = process.env.NEXT_PUBLIC_WF_HOSTED==='1'
    ? 'Tool /tools/' + slug + ' • Draft for private review'
    : 'Proposed path /tools/' + slug + ' • Private preview only'
  const draft = ['Referral draft',options[slug],title,intro,path,disclaimer,'VA reference reviewed December 16, 2026',source,url]
  return <div className="wrap section supporting referralGuide">
    <Miniature key={slug} index={{purchase:4,housing:0,'adaptive-sports':3}[slug]} />
    <p className="eyebrow">Advocate resources</p>
    <h1>Prepare a <em>referral</em></h1>
    <p className="muted mt-3">Create a one-page draft without personal details, tracking codes or purchase offers.</p>
    <div className="split mt-8 items-start">
      <section className="panel stack print:hidden" aria-label="Referral options">
        <label htmlFor="referral" className="font-semibold">Choose a topic</label>
        <select id="referral" value={slug} onChange={e=>setSlug(e.target.value as keyof typeof options)}>
          {Object.entries(options).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
        <p>Print the topic and VA source to review together. This private draft has no public link. Keep it for review until a contact for corrections is available.</p>
        <a href={'/tools/'+slug}>Open the free tool</a>
      </section>
      <article className="panel stack" aria-live="polite">
        <p className="eyebrow">Referral draft</p>
        <h2>{title}</h2>
        <p>{intro}</p>
        <p className="notice">Draft for private review. Check current guidance with VA before making a decision.</p>
        <span className="hidden print:block">{path}</span>
        <a href={url} rel="noreferrer">VA · {source}</a>
        <span className="hidden print:block break-all">{url}</span>
        <p className="muted">Reviewed December 16, 2026. {disclaimer}</p>
        <div className="actions print:hidden">
          <button className="btn" onClick={()=>download(slug+'-referral',draft)}><Download size={17} aria-hidden/>Download draft</button>
          <button className="btn secondary" onClick={()=>window.print()}><Printer size={17} aria-hidden/>Print</button>
        </div>
      </article>
    </div>
  </div>
}
