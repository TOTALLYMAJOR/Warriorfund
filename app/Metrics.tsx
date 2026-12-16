'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'

// Only the loopback demo accepts writes. The gateway also enforces this on the server.
const localDemo=()=>process.env.NEXT_PUBLIC_WF_HOSTED!=='1' && ['127.0.0.1','localhost'].includes(location.hostname)
// This page's origin cannot change without a new document.
const subscribe=()=>()=>{}
export function useLocalDemo(){
  return useSyncExternalStore(subscribe,localDemo,()=>false)
}

export function DemoPrivacy({children}:{children:React.ReactNode}){
  return useLocalDemo()?children:<>
    <h3>Read-only preview</h3>
    <p>Usage counters and test orders are off. You can still use all nine tools and save a copy of your plan on this device.</p>
  </>
}

let canReturn = false
export function returnToExample() {
  if (canReturn && window.history.length > 1) window.history.back()
  else window.location.assign('/tools/purchase')
}

export default function Metrics() {
  const path=usePathname()
  const previous=useRef<string | null>(null)
  useEffect(()=>{
    if(previous.current===path) return
    canReturn = previous.current !== null && previous.current !== '/checkout' && previous.current !== '/support'
    previous.current=path
    if(!localDemo()) return
    try {
      const saved=sessionStorage.getItem('wf-tab')
      const tab=saved && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(saved) ? saved : crypto.randomUUID()
      sessionStorage.setItem('wf-tab',tab)
      void fetch('/api/metrics',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({tab,event:crypto.randomUUID()}), referrerPolicy:'no-referrer',
        credentials:'omit',keepalive:true}).catch(()=>{})
    } catch { /* The guide stays usable with storage blocked. */ }
  },[path])
  return null
}
