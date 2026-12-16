'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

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
    if(process.env.NEXT_PUBLIC_WF_HOSTED==='1'||!['127.0.0.1','localhost'].includes(location.hostname)) return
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
