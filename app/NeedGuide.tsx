'use client'

import {useRef,useState} from 'react'
import {ArrowLeft, ArrowRight, ArrowUpRight, Compass, Phone, Printer, X} from 'lucide-react'
import {catalog,entries,guides,groupOf} from '../lib/discovery.mjs'
import federal from '../lib/federal-catalog.generated.json'

export type Topic=keyof typeof guides
type Advice={id:string,title:string,step:string,summary:string,source:string,link:string,phone?:string,tool?:string}
const topics: Record<Topic,[string,string,number]>={
  family:['Caregiving','A break, training or coverage',6],
  housing:['Housing','A safer home or help with rent',0],
  survivor:['After a loss','Burial, benefits or an open claim',2],
  notice:['A VA letter or bill','Decisions, charges and time limits',8]
}
const destinations:Record<string,string[]>=catalog
const official=(url:string,label:string)=><a href={url} target="_blank" rel="noopener noreferrer">
  {label} <ArrowUpRight aria-hidden size={17}/><span className="sr-only"> (opens in a new tab)</span>
</a>

// Keep the selected action in memory only. Search, guided choices and tool pages
// share the same source, contact, and next step.
export function Answer({item,open,current}:{item:Advice,open?:(topic:Topic)=>void,current?:string}){
  const topic=groupOf(item.id) as Topic|undefined
  const url=destinations[item.source][1]
  const tool=entries.find(row=>row[0]===item.tool)
  const picture=topic?topics[topic][2]:item.source.startsWith('V')?1:5
  const warning=federal.families.find(f=>f.warning&&f.routes.some(r=>r.id===item.source))?.warning
  return <article className={'nextAction tone'+picture%4} data-need={item.id}>
    <div>
      <p className="eyebrow">{topic?topics[topic][0]:'Benefits guide'}</p>
      <h3>{item.title}</h3>
      <p>{item.summary}</p>
      <p className="doNext">{item.step}</p>
      {warning&&<p className="verifyFirst"><span><strong>Confirm with the agency.</strong> {warning}</span></p>}
      <div className="sourceActions">
        {item.phone&&<a href={'tel:'+item.phone.replace(/-/g,'')}><Phone size={17} aria-hidden/> {item.phone}</a>}
        {official(url,item.link)}
      </div>
      <p className="sourceNote">Reviewed Dec 16, 2026 · Verify with VA</p>
      <p className="hidden print:block">{url}</p>
    </div>
    <div className="moreHelp">
      <span aria-hidden className="guideArt" style={{backgroundPosition:picture%3*50+'% '+Math.floor(picture/3)*50+'%'}}/>
      {topic&&open&&<button onClick={()=>open(topic)}>More options <ArrowRight size={16} aria-hidden/></button>}
      {tool&&tool[0]!==current&&<a href={'/tools/'+tool[0]}>{tool[1]} <ArrowRight size={16} aria-hidden/></a>}
      <button onClick={()=>window.print()}><Printer size={16} aria-hidden/>Print this step</button>
    </div>
  </article>
}

export function References({ids}:{ids:string[]}){
  return <div className="referenceList">
    <p>Check current requirements and availability with the program. Some references cover closed or earlier programs.</p>
    {ids.map(id=>{
      const [title,url]=destinations[id]
      return <div key={id}>{official(url,title)} <span>{new URL(url).hostname.replace(/^www\./,'')}</span></div>
    })}
  </div>
}

export function NeedGuide({initial,close,embedded,find}:{initial?:Topic,close:()=>void,embedded?:string,find?:()=>void}){
  const [topic,setTopic]=useState(initial)
  const [choice,setChoice]=useState<Advice>()
  const title=useRef<HTMLHeadingElement>(null)
  function show(next?:Topic,item?:Advice){
    setTopic(next)
    setChoice(item)
    requestAnimationFrame(()=>title.current?.focus())
  }
  const group=topic&&guides[topic]
  return <section className="needGuide" aria-label="Guided help">
    <div className="guideBar">
      {topic&&!embedded&&<button onClick={()=>show()}><ArrowLeft aria-hidden size={16}/>All topics</button>}
      {!topic&&find&&<button onClick={find}>Find my benefits <ArrowRight aria-hidden size={16}/></button>}
      <button onClick={close}>Close guide <X aria-hidden size={16}/></button>
    </div>
    <h2 ref={title} tabIndex={-1}>{choice?'Your next step':group?.question??'What would help you today?'}</h2>
    {!group?<div className="guideTopics">{(Object.keys(topics) as Topic[]).map(key=>{
      const [name,description,index]=topics[key]
      return <button key={key} data-guide={key} className={'tone'+index%4} onClick={()=>show(key)}>
        <span aria-hidden className="guideArt" style={{backgroundPosition:index%3*50+'% '+Math.floor(index/3)*50+'%'}}/>
        <span><strong>{name}</strong>{description}</span><ArrowRight size={18} aria-hidden/>
      </button>
    })}</div>:choice?<Answer item={choice} open={show} current={embedded}/>:<>
      {topic==='notice'&&<p>Check the date and instructions on the letter now. A personal reminder cannot extend a deadline.</p>}
      <div className="needChoices">{group.choices.map(item=>
        <button key={item.id} data-choice={item.id} onClick={()=>show(topic,item)}>{item.label}<ArrowRight aria-hidden size={17}/></button>
      )}</div>
    </>}
  </section>
}

const shortcuts:Record<string,[Topic,string,string]>={
  family:['family','What kind of support do you need?','Find a break, training, financial help or coverage.'],
  housing:['housing','What needs to change at home?','Explore ramps, safer showers, rent and urgent housing help.'],
  review:['notice','Did VA send you a decision or bill?','Check your notice now. A reminder cannot extend a deadline.']
}
export function ToolGuide({slug}:{slug:string}){
  const [open,setOpen]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const destination=useRef<HTMLDivElement>(null)
  if(!shortcuts[slug])return null
  const [topic,label,info]=shortcuts[slug]
  return <div className="toolGuide" ref={destination}>
    {open?<NeedGuide initial={topic} embedded={slug} close={()=>{
      setOpen(false)
      requestAnimationFrame(()=>trigger.current?.focus())
    }}/>:<button className="guideShortcut" ref={trigger} onClick={()=>{
      setOpen(true)
      requestAnimationFrame(()=>destination.current?.querySelector('h2')?.focus())
    }}>
      <Compass size={24} aria-hidden/><span><strong>{label}</strong>{info}</span><ArrowRight size={19} aria-hidden/>
    </button>}
  </div>
}
