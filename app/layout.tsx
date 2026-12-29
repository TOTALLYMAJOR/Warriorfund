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
function WelcomeFlag(){
 return <span className="welcomeFlag" aria-hidden="true">
  <svg focusable="false">
   <defs>
    <pattern id="flagStars" width="8%" height="50%" viewBox="0 0 12 12">
     <path fill="white" d="M3 0 3.7 2.1H6L4.1 3.5 4.8 5.7 3 4.4 1.2 5.7 1.9 3.5 0 2.1H2.3Z M9 6 9.7 8.1H12L10.1 9.5 10.8 11.7 9 10.4 7.2 11.7 7.9 9.5 6 8.1H8.3Z"/>
    </pattern>
   </defs>
   <svg viewBox="0 0 198 104" preserveAspectRatio="none">
    <g fill="none" stroke="#b32840" strokeWidth="8">
     {[4,20,36,52,68,84,100].map(y=><path key={y} transform={`translate(0 ${y})`} d="M0 0H198"/>)}
    </g>
   </svg>
   <rect width="34%" height="53.846%" fill="#183c60"/>
   <rect width="34%" height="53.846%" fill="url(#flagStars)"/>
  </svg>
 </span>
}
export default function Layout({children}:{children:React.ReactNode}){
 const beta=process.env.WF_PUBLIC_BETA==='1'
 return <html lang="en"><head>
   <style>{'@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}'}</style>
 </head><body>{!beta && <Metrics/>}
 <a href="#content" className="skip">Skip to content</a>
 <header className="siteHead"><WelcomeFlag/><div className="wrap bar"><Brand/><div className="quickNav"><UrgentHelp/><Navigation/></div></div></header>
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
