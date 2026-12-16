'use client'
import { useState } from 'react'
import styles from '../software/tour.module.css'

export default function Storage() {
  const [backup, setBackup] = useState(false)
  const [lost, setLost] = useState(false)
  return <section className="panel stack">
    <p className="eyebrow">Planned desktop storage · Simulation</p>
    <h2>What if you lose the computer?</h2>
    <p>Start with a sample folder on your computer. Compare the choices below. No files, device settings or cloud accounts change.</p>
    <label className={styles.check}><input type="checkbox" checked={backup} onChange={e => setBackup(e.target.checked)} />Include a separate offline backup before loss</label>
    <button className="btn secondary" onClick={() => setLost(!lost)}>{lost ? 'Show the original computer' : 'Simulate device loss'}</button>
    <div role="status">
      <div className={styles.row}>Local folder <strong>{lost ? 'Unavailable' : 'On this computer'}</strong></div>
      <div className={styles.row}>External drive <strong>{backup ? 'Separate copy' : 'No copy'}</strong></div>
      <div className={styles.row}>Mobile sync <strong>Off by default</strong></div>
      <p className="notice mt-4">{!lost ? 'Only a separate copy can help if the original device is lost in this example.' : backup ? 'Recover the last backup by connecting the separate drive to a replacement computer, selecting the copy and checking the restored records.' : 'The only copy was on the lost computer. Try the same example with an offline backup.'}</p>
    </div>
    <p>Planned mobile sync would transfer selected records to a paired device with permission. It could also copy deletions. Keep an independent backup.</p>
  </section>
}
