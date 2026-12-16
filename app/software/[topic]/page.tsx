import Link from 'next/link'
import { notFound } from 'next/navigation'
import { topics, type Topic } from '../topics'
import Demo from './Demo'
import Miniature from '../../Miniature'
import { scenes } from '../scenes'
import styles from '../tour.module.css'

type Props = { params: Promise<{topic: string}> }

function topicKey(value: string): Topic {
  if (!Object.hasOwn(topics, value)) notFound()
  return value as Topic
}

export async function generateMetadata({ params }: Props) {
  return { title: topics[topicKey((await params).topic)].label + ' example' }
}

export default async function Example({ params }: Props) {
  const key = topicKey((await params).topic)
  const topic = topics[key]
  const accent = topic.title.lastIndexOf(' ') + 1
  return <div className={'wrap section supporting sampleTour ' + styles.tour}>
    <div className={'stack ' + styles.noPrint}>
      <Miniature records index={scenes[key]} />
      <Link href="/software">← All software examples</Link>
      <p className="eyebrow">{topic.label} · Fictional example</p>
      <h1>{topic.title.slice(0, accent)}<em>{topic.title.slice(accent)}</em></h1>
      <p>{topic.description} Changes stay in this preview. <Link href="/privacy">How storage works</Link></p>
    </div>
    <Demo key={key} topic={key} />
    <nav aria-label="After the example" className={'actions ' + styles.noPrint}>
      <Link href="/tools" className="btn secondary">Explore free tools</Link>
      <Link href="/software">See desktop features and pricing</Link>
    </nav>
  </div>
}
