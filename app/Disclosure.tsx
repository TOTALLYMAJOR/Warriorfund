'use client'

import {applies,checkRates,published} from '../lib/financial.mjs'
import {support} from '../lib/support.mjs'
import useLocalDay from './useLocalDay'
import styles from './disclosure.module.css'

export default function Disclosure({id,detail=false,answers,noteOnly=false,route}:{id:string,detail?:boolean,answers?:Record<string,string>,noteOnly?:boolean,route?:string}){
  const day=useLocalDay()
  const row=published(id,day,answers??{route:route??''})
  if(!detail&&!applies(id,route))return null
  if(detail&&day&&checkRates(id)&&(!row||!applies(id,route)))return <span className={styles.value}>Check the current amount for this situation with the agency.</span>
  if(!row){
    const value=support(id)
    if(!value||detail||answers||['H02','H03','H11','H18','H32','H33','H36','M08','M15','M16','M17'].includes(id))return null
    return <span className={styles.value}>{value.label}</span>
  }
  return <span className={styles.value}>
    {detail&&!noteOnly&&<span className={styles.caption}>{row.kind}</span>}
    {!noteOnly&&<b>{row.text}</b>}
    {detail&&<span className={styles.note}>{row.note} <a href={row.source} target="_blank" rel="noopener noreferrer">Verify amount ↗</a></span>}
  </span>
}
