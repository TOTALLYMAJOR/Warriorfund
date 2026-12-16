'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, ClipboardList, Stethoscope, Armchair, CalendarDays, Scale, FileBadge } from 'lucide-react'
import { topics, type Topic } from './topics'
import styles from './tour.module.css'

const icons = { claims: ClipboardList, medical: Stethoscope, property: Armchair, household: CalendarDays, legal: Scale, grants: FileBadge }
const keys = Object.keys(topics) as Topic[]
// A client-side return from test checkout remounts this view. Keep only the
// category choices in this tab's memory. A full reload starts a new example.
let hiddenThisVisit: Topic[] = []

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
        const Icon = icons[key]
        return <Link key={key} href={'/software/' + key} className={'panel ' + styles.card}>
          <div className={styles.row}><Icon aria-hidden size={30} /><ArrowRight aria-hidden /></div>
          <span className={styles.step}>{topics[key].label}</span>
          <h2>{topics[key].title}</h2>
          <p>{topics[key].description}</p>
        </Link>
      })}
    </div>
  </>
}
