'use client'

import {useEffect,useState,type ReactNode} from 'react'
import {BookOpen,Check,ChevronDown,Copy,MessageCircle,Share2,type LucideIcon} from 'lucide-react'
import styles from './programHelp.module.css'

const terms={
  SAH:['Specially Adapted Housing','Ask about building, buying or changing a permanent home.'],
  SHA:['Special Home Adaptation','Ask about adapting a permanent home for specific needs.'],
  TRA:['Temporary Residence Adaptation','Changes to a family member’s home while you stay there temporarily.'],
  HISA:['Home Improvements and Structural Alterations','Home changes related to a medical need, such as safer access to a bathroom.'],
  AAE:['Automobile Adaptive Equipment','Equipment that helps someone enter, leave or operate a vehicle.'],
  PCAFC:['Program of Comprehensive Assistance for Family Caregivers','A VA program for family members providing personal care.'],
  CHAMPVA:['Civilian Health and Medical Program of the Department of Veterans Affairs','Health coverage for certain family members and caregivers.'],
  DIC:['Dependency and Indemnity Compensation','A benefit for certain surviving family members.'],
  SGLI:['Servicemembers’ Group Life Insurance','Group life insurance for service members.'],
  VGLI:['Veterans’ Group Life Insurance','Group life insurance after leaving service.'],
  VMLI:['Veterans’ Mortgage Life Insurance','Life insurance tied to a home mortgage.'],
  SMC:['Special Monthly Compensation','Additional compensation for certain circumstances or care needs.'],
  'HUD-VASH':['HUD–Veterans Affairs Supportive Housing','Rental assistance paired with VA support services.'],
  'VR&E':['Veteran Readiness and Employment','Help preparing for work or living more independently.'],
  PTSD:['Posttraumatic stress disorder','A condition that can develop after a traumatic event.'],
  FMLA:['Family and Medical Leave Act','A law that covers certain kinds of leave from work.'],
  VSO:['Veterans Service Organization','An organization that can help veterans navigate benefits.'],
  TDIU:['Total Disability based on Individual Unemployability','Ask VA how a service-connected condition affects the ability to work.'],
  HUD:['Department of Housing and Urban Development','The federal housing agency.'],
  DoD:['Department of Defense','The department responsible for the military services.'],
  SBA:['Small Business Administration','Federal support for small businesses.'],
  DOL:['Department of Labor','The agency for employment and workplace issues.'],
  OPM:['Office of Personnel Management','The agency for federal employment and benefits.'],
  SSA:['Social Security Administration','The agency that manages Social Security benefits.'],
  NPS:['National Park Service','The agency that manages national parks.'],
  IRS:['Internal Revenue Service','The federal tax agency.'],
  FCC:['Federal Communications Commission','The agency that regulates communications.'],
  USDA:['U.S. Department of Agriculture','The federal department for farming and rural programs.'],
  FSA:['Farm Service Agency','A USDA agency that helps farmers access farm programs.'],
  RMA:['Risk Management Agency','A USDA agency that oversees crop insurance.'],
  NRCS:['Natural Resources Conservation Service','A USDA agency that helps with land conservation.'],
  FY:['Fiscal year','The year used for a budget or benefit limit.'],
  VA:['U.S. Department of Veterans Affairs','The federal agency responsible for many veterans’ benefits.']
} as const

type Term=keyof typeof terms
const byTopic:Record<string,Term[]>={
  housing:['SAH','SHA','TRA','HISA','FY'],auto:['AAE'],purchase:['AAE'],
  family:['PCAFC','CHAMPVA'],insurance:['SGLI','VGLI'],dic:['DIC'],
  adaptation:['SAH','SHA','TRA','HISA'],appeal:['VSO'],
  H41:['SAH','SHA'],H42:['SHA','SAH'],H43:['TRA','SAH','SHA'],
  H46:['HISA'],V01:['AAE'],M66:['PCAFC'],M69:['CHAMPVA'],
  D15:['SMC'],P12:['DIC'],I01:['SGLI','VGLI'],I04:['VGLI','SGLI']
}

const questions:Record<string,string>={
  H02:'I need a safe place to stay tonight. Can you help me find an opening nearby? Who should I call if there’s no space?',
  H03:'Where is the nearest drop-in center? When can I come in and what should I bring?',
  H11:'I’m worried about losing my housing. Who can help with rent or finding a place to stay?',
  M08:'I’m calling about emergency care outside VA. Who can help me understand what needs to be reported and when?',
  H41:'I want to make my home easier to get around. Which grant should I ask about, and what should I check before work starts?',
  H46:'I need to make my home safer. Can you tell me what my care team needs to document before work begins?',
  M57:'I help care for a veteran and need a break. What respite options are available nearby, and how do I arrange them?',
  M66:'I help care for a veteran at home. Can you explain the different caregiver programs and how we can get started?',
  M15:'I need help staying safe right now. Can you stay with me while we figure out the next step?',
  treatment:'I have questions about a treatment decision. Who can explain the decision and how to request a review?',
  burial:'I’m calling after a death. Who can help arrange a burial, and what records should I have ready?',
  pendingClaim:'A family member died while a claim was open. How do I check its status and ask about continuing it?',
  P12:'I’m calling after a loss. Can you help me understand survivor compensation and what records I might need?',
  V01:'Before I buy a vehicle, what needs approval? Should I ask about the vehicle and the equipment separately?',
  I04:'I have a question about life insurance after service. What dates and coverage records should I check?',
  appeal:'I received a decision letter. Can you help me find the deadline on it and explain my review options?',
  bill:'I have a question about a bill. How can I check the charge and find out when I need to respond?',
  debt:'I received a debt notice. How can I check the amount and find the deadline to respond?',
  care:'I’d like to apply for health care. What should I have ready and how can I apply?',
  review:'When should I follow up? Is there an official deadline I should check separately?',
  statement:'Can you help me separate confirmed amounts from estimates? Where can I check the figures?',
  'adaptive-sports':'Who can verify my training program, and what records should I ask my coach for?'
}
const related:Record<string,string>={
  rent:'H11',shelter:'H02',housing:'H41',adaptation:'H41',H42:'H41',H43:'H41',
  respite:'M57',family:'M66',stipend:'M66',dic:'P12',shower:'H46',temporary:'H41',
  purchase:'V01',auto:'V01',insurance:'I04',M16:'M15',M17:'M15'
}

function Row({icon:Icon,label,children}:{icon:LucideIcon,label:string,children:ReactNode}){
  return <details className={styles.row}>
    <summary><Icon size={19} aria-hidden/>{label}<ChevronDown size={17} aria-hidden/></summary>
    <div className={styles.content}>{children}</div>
  </details>
}

function Definitions({items}:{items:Term[]}){
  return <Row icon={BookOpen} label={'Abbreviations · '+items.slice(0,2).join(', ')+(items.length>2?' +'+(items.length-2):'')}>
    <dl>{items.map(key=><div key={key}>
      <dt>{key} · {terms[key][0]}</dt>
      <dd>{terms[key][1]}</dd>
    </div>)}</dl>
  </Row>
}

export function HousingTerms(){
  return <div className={styles.help}><Definitions items={byTopic.housing}/></div>
}

function ShareLink({url}:{url:string}){
  const [canShare,setCanShare]=useState(false)
  const [status,setStatus]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>setCanShare(typeof navigator.share==='function'),[])
  async function send(share:boolean){
    setBusy(true)
    setStatus('')
    try{
      if(share)await navigator.share({url})
      else await navigator.clipboard.writeText(url)
      setStatus(share?'Share menu closed.':'Link copied.')
    }catch(error){
      if(share&&error instanceof DOMException&&error.name==='AbortError')setStatus('Sharing cancelled.')
      else setStatus('Select the link above to copy manually.')
    }finally{
      setBusy(false)
    }
  }
  return <Row icon={Share2} label="Share the official link">
    <p>This link reveals the topic. It doesn’t include your search, answers or plan.</p>
    <input aria-label="Public link" type="text" readOnly value={url} onFocus={event=>event.currentTarget.select()}/>
    <div className={styles.buttons}>
      <button type="button" className={styles.copy} disabled={busy} onClick={()=>send(false)}><Copy size={16} aria-hidden/>Copy link</button>
      {canShare&&<button type="button" className={styles.share} disabled={busy} onClick={()=>send(true)}><Share2 size={16} aria-hidden/>Share link</button>}
    </div>
    <div role="status">{status==='Link copied.'&&<Check size={17} aria-hidden/>}{status}</div>
  </Row>
}

// Only pass static catalog names and public agency URLs. Never use the current
// location, a visitor's query, selected answers, plan or generated summary.
export default function ProgramHelp({topic,name,url,context=''}:{
  topic:string,name:string,url:string,context?:string
}){
  const question=questions[related[topic]??topic]??
    'I have a question about '+name+'. Am I in the right place? What should I have ready, and is there a deadline?'
  const words=(name+' '+context).split(/[^a-zA-Z&-]+/)
  const items=[...new Set([...(byTopic[topic]??byTopic[related[topic]]??[]),...(Object.keys(terms) as Term[]).filter(key=>words.includes(key))])]
  return <div className={styles.help} role="group" aria-label="Program help">
    <Row icon={MessageCircle} label="What to say">
      <blockquote>“{question}”</blockquote>
    </Row>
    {items.length>0&&<Definitions items={items}/>}
    {/^https:\/\/[\w.-]+\.(gov|mil)\//.test(url)&&<ShareLink key={url} url={url}/>}
  </div>
}
