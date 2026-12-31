import {X} from 'lucide-react'

type Filter = {label?:string, remove:()=>void, focus:string}

export default function FilterChips({filters}:{filters:Filter[]}){
  const active=filters.filter(item=>item.label)
  if(!active.length)return null
  return <div className="filterChips print:hidden" role="group" aria-label="Active filters">
    {active.map(({label,remove,focus})=>
      <button key={label} type="button" aria-label={'Remove '+label+' filter'} onClick={()=>{
        remove()
        requestAnimationFrame(()=>document.querySelector<HTMLElement>(focus)?.focus())
      }}>{label}<X size={16} aria-hidden/></button>)}
  </div>
}
