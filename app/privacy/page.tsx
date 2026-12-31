import Storage from './Storage'
import {DemoPrivacy} from '../Metrics'
import Miniature from '../Miniature'
import styles from '../software/tour.module.css'

export const metadata = { title: 'Privacy and storage choices' }

export default function Privacy() {
  return <div className={'wrap section stack supporting privacyGuide ' + styles.tour}>
    <Miniature records index={6} />
    <p className="eyebrow">Privacy &amp; storage</p>
    <h1>Where will my records <em>live?</em></h1>
    <p>Use fictional examples here. No account, medical files or personal identifiers are needed.</p>
    <div className={styles.grid}>
      <section className="panel stack">
        <h2>On this website</h2>
        <h3>Temporary examples</h3>
        <p>Tool answers stay in this browser. They aren’t sent to the desktop software. Refresh to start again. Your browser may preserve a page when you go back.</p>
        <h3>Copies you choose to make</h3>
        <p>Copy link and Share link use only the public agency address shown. The topic may be visible to others. Your answers and plan aren’t included. Your clipboard or sharing app may keep a copy.</p>
        <p>A download creates a file in your chosen location or Downloads folder. Printing may save a PDF or send a copy to a printer. Delete copies you no longer need on shared devices.</p>
      </section>
      <section className="panel stack">
        <h2>On the preview server</h2>
        {process.env.NEXT_PUBLIC_WF_HOSTED==='1' ? <>
          <p>App usage counters and checkout are off. The hosting service may keep technical request logs.</p>
          {process.env.WF_PUBLIC_BETA==='1' ? <p>The corrections link opens your email app. If you send a message, the reviewer receives your email address and what you write. Include only the page title and wording to check. Leave out personal, medical and claim details.</p> :
            <p>Use fictional details. Keep medical records and personal identifiers out of your feedback.</p>}
        </> : <DemoPrivacy>
        <h3>Anonymous counts</h3>
        <p>A random tab identifier helps estimate sessions and page views. These counts don’t identify individual people. The counter excludes your searches and answers.</p>
        <h3>Test checkout</h3>
        <p>Simulated orders send an order identifier, order type and test actions to the preview server. Voluntary support also sends the chosen amount. Order records are separate from tool inputs. No card details are collected.</p>
        </DemoPrivacy>}
      </section>
    </div>
    <Storage />
    <div className="actions"><a className="btn" href="/tools">Explore free tools</a><a className="btn secondary" href="/software">Explore the software preview</a></div>
  </div>
}
