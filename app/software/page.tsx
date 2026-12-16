import Link from 'next/link'
import Examples from './Examples'
import styles from './tour.module.css'

export const metadata = { title: 'Desktop software preview' }

export default function Software() {
  return <div className={'wrap section supporting softwareTour ' + styles.tour}>
    <div className="stack">
      <p className="eyebrow">Desktop software preview</p>
      <h1>What do you need to <em>keep track of?</em></h1>
      <p>Try a fictional household record. See how a document becomes a next step, a calendar entry or a report. Anyone can try the examples for free.</p>
    </div>
    <Examples />
    <section className="panel stack">
      <p className="eyebrow">Planned Windows software</p>
      <h2>Keep your records between visits</h2>
      <p>The proposed desktop app would connect claims, medications, pets and property to a calendar and reports. VA grant tracking and legal matters are planned too.</p>
      <p>Choose a local folder and a separate backup. Optional mobile sync would start off. This web tour only shows examples. It creates no desktop records or alerts.</p>
      <p><strong>$89.99 one time</strong> is the proposed Windows price. Mobile availability and terms are undecided. No payment or license in this preview.</p>
      <div className="actions">
        <Link className="btn secondary" href="/privacy">Preview storage choices</Link>
        {process.env.NEXT_PUBLIC_WF_HOSTED!=='1' && <Link className="btn" href="/checkout">Try test checkout</Link>}
      </div>
      <Link href="/tools">Return to free tools</Link>
    </section>
  </div>
}
