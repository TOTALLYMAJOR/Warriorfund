import {notFound} from 'next/navigation'
import {topics, isSlug} from '../../../lib/benefitsData'
import Tool from './Tool'

type Props = {params: Promise<{slug:string}>}
export const generateStaticParams = () => Object.keys(topics).map(slug => ({slug}))

export async function generateMetadata({params}: Props) {
  const {slug} = await params
  if (!isSlug(slug)) notFound()
  return {title: topics[slug][0], description: topics[slug][1]}
}

export default async function ToolPage({params}: Props) {
  const {slug} = await params
  if (!isSlug(slug)) notFound()
  return <Tool key={slug} slug={slug}/>
}
