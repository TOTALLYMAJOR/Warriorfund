'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Miniature from '../Miniature'
import { useLocalDemo } from '../Metrics'
import { topics, type Topic } from './topics'
import styles from './tour.module.css'

import { scenes } from './scenes'
const keys = Object.keys(topics) as Topic[]
// A client-side return from test checkout remounts this view. Keep only the
// category choices in this tab's memory. A full reload starts a new example.
let hiddenThisVisit: Topic[] = []

export function CheckoutLink() {
  const local = useLocalDemo()
  return <Link className="btn" href="/checkout">{local ? 'Try test checkout' : 'About checkout'}</Link>
}

export default function Examples() {
  const [hidden, renderHidden] = useState<Topic[]>(() => hiddenThisVisit)
  function setHidden(next: Topic[]) {
    hiddenThisVisit = next
    renderHidden(next)
  }
  return <>
    <details className="mt-4">
      <summary>Show or hide categories</summary>
      <fieldset><legend>Choose examples to show on this page</legend>
        {keys.map(key => <label key={key} className={styles.check}>
          <input type="checkbox" checked={!hidden.includes(key)}
            onChange={e => setHidden(e.target.checked ? hidden.filter(x => x !== key) : [...hidden, key])} />
          {topics[key].label}
        </label>)}
      </fieldset>
    </details>
    {hidden.length > 0 && <button className={styles.text} onClick={() => setHidden([])}>Restore all categories</button>}
    <div className={styles.grid}>
      {keys.filter(key => !hidden.includes(key)).map(key => {
        const index = scenes[key]
        return <Link key={key} href={'/software/' + key} className={'panel ' + styles.card}>
          <div className="recordScene"><Miniature records index={index} /><ArrowRight aria-hidden /></div>
          <span className={styles.step}>{topics[key].label}</span>
          <h2>{topics[key].title}</h2>
          <p>{topics[key].description}</p>
        </Link>
      })}
    </div>
  </>
}
