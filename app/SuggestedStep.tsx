'use client'

import {useEffect,useRef,type ReactNode} from 'react'
import {ArrowRight} from 'lucide-react'

export default function SuggestedStep({active,children}:{active:boolean,children:ReactNode}){
  const marker=useRef<HTMLSpanElement>(null)
  useEffect(()=>{
    const node=marker.current
    if(!active||!node||typeof IntersectionObserver==='undefined'||
      matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)').matches)return

    // The link and label are present from the start. Only the light waits.
    let visible=false
    const observer=new IntersectionObserver(async entries=>{
      visible=entries[entries.length-1].intersectionRatio>=.6
      if(!visible)return
      const arrival=document.querySelector('[data-landed]:focus')
      const glow=arrival?.getAnimations?.().find(a=>'animationName' in a&&a.animationName==='landingGlow')
      if(glow)await Promise.allSettled([glow.finished])
      if(!visible||!node.isConnected)return
      observer.disconnect()
      node.dataset.glow=''
    },{threshold:.6})
    observer.observe(node)
    return ()=>{visible=false;observer.disconnect()}
  },[active])

  if(!active)return children
  return <span className="suggestedStep" ref={marker}>
    <span><ArrowRight size={16} aria-hidden/>Suggested next step</span>
    {children}
  </span>
}
