'use client'

import {published} from '../lib/financial.mjs'
import useLocalDay from './useLocalDay'
import styles from './disclosure.module.css'

export default function Disclosure({id,detail=false,answers,noteOnly=false}:{id:string,detail?:boolean,answers?:Record<string,string>,noteOnly?:boolean}){
  const row=published(id,useLocalDay(),answers)
  if(!row)return null
  return <span className={styles.value}>
    {detail&&!noteOnly&&<span className={styles.caption}>{row.kind}</span>}
    {!noteOnly&&<b>{row.text}</b>}
    {detail&&<span className={styles.note}>{row.note} <a href={row.source} target="_blank" rel="noopener noreferrer">Verify amount ↗</a></span>}
  </span>
}
