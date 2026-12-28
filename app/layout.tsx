import Link from 'next/link'
import Metrics from './Metrics'
import '@fontsource-variable/manrope'
import './globals.css'
import './explorer.css'
import './planning.css'
import './supporting.css'
import './finish.css'
import './discovery.css'
import './federal.css'
import './visit.css'
import UrgentHelp from './UrgentHelp'
import { ShieldCheck, ArrowUpRight } from 'lucide-react'
import Navigation from './Navigation'
import VisitEstimates from './VisitEstimates'
import type { Metadata } from 'next'

export const metadata: Metadata = {
 title: { default:'Warriorfund | Veterans Benefits Guide', template:'%s | Warriorfund' },
 description:'Explore free, independent planning tools for veterans, families and caregivers.',
 robots:{index:false,follow:false}
}
function Brand(){
 return <a className="brand" href="/" aria-label="Warriorfund home">
  <svg width="39" height="44" viewBox="0 0 40 44" aria-hidden="true">
   <path fill="#102e43" d="M2 3h36v18Q38 34 20 43 2 34 2 21Z"/>
   <path fill="#79c8b0" d="M2 18l18 10 18-10v6L20 34 2 24Z"/>
   <path fill="#fff" d="m20 6 2.2 6 6.4.2-5.1 4 1.8 6.2-5.3-3.6-5.3 3.6 1.8-6.2-5.1-4 6.4-.2Z"/>
  </svg><span>Warrior<span>fund</span></span></a>
}
export default function Layout({children}:{children:React.ReactNode}){
 const beta=process.env.WF_PUBLIC_BETA==='1'
 return <html lang="en"><head>
   <style>{'@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}'}</style>
 </head><body>{!beta && <Metrics/>}
 <a href="#content" className="skip">Skip to content</a>
 <header className="siteHead"><div className="wrap bar"><Brand/><div className="quickNav"><UrgentHelp/><Navigation/></div></div></header>
 <main id="content"><VisitEstimates>{children}</VisitEstimates></main>
 <footer className="siteFoot"><div className="wrap">
  <div className="bar"><Brand/><nav aria-label="Footer"><a href="/resources">Resources</a><a href="/software">Software preview</a>{!beta && <Link href="/support" prefetch={false}>Support development</Link>}<a href="/privacy">Privacy</a></nav></div>
  {beta && <div className="betaNotice">
    <p><strong>Public beta.</strong> Warriorfund doesn’t pay benefits or decide eligibility. We’re reviewing the guidance, policies, branding and how the site works on different devices.</p>
    <p><strong>Report a correction.</strong> Email the page title and the wording that looks wrong to <a href="mailto:flightcontrol@quietpilot.us?subject=Warriorfund%20correction">flightcontrol@quietpilot.us</a>. Leave out personal, medical and claim details. For urgent help, use the button at the top of the page.</p>
  </div>}
  <div className="fine"><span><ShieldCheck size={19}/> Independent guide. No VA affiliation. Confirm eligibility and awards with the relevant agency.</span><a href="https://www.va.gov/">Visit VA.gov <ArrowUpRight size={16}/></a></div>
 </div></footer></body></html>
}
