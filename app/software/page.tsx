import Link from 'next/link'
import Examples, { CheckoutLink } from './Examples'
import styles from './tour.module.css'

export const metadata = { title: 'Desktop software preview' }

export default function Software() {
  return <div className={'wrap section supporting softwareTour ' + styles.tour}>
    <div className="stack">
      <p className="eyebrow">Desktop software preview</p>
      <h1>What do you need to <em>keep track of?</em></h1>
      <p>Practice with fictional records for free. Link a document, set a sample reminder and download a report. Only the copy you download stays with you.</p>
    </div>
    <Examples />
    <section className="panel stack">
      <p className="eyebrow">Planned Windows software</p>
      <h2>Keep your records between visits</h2>
      <p>The planned app would save your records in a folder you choose, with a separate backup and optional mobile sync turned off by default.</p>
      <p>This web tour resets on reload. It creates no desktop records or real alerts.</p>
      {process.env.WF_PUBLIC_BETA!=='1' && <p><strong>$89.99 one time</strong> is the proposed Windows price. Mobile availability and terms are undecided. No payment or license in this preview.</p>}
      <div className="actions">
        <Link className="btn secondary" href="/privacy">Preview storage choices</Link>
        {process.env.NEXT_PUBLIC_WF_HOSTED!=='1' && <CheckoutLink />}
      </div>
      <Link href="/tools">Return to free tools</Link>
    </section>
  </div>
}
