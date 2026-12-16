import {useEffect, useState} from 'react'

// Keep device time separate from the fixed dates in the fictional records.
export default function useLocalDay(enabled=true){
  const [day,setDay]=useState('')
  useEffect(()=>{
    if(!enabled)return
    function update(){
      const now=new Date()
      setDay([now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'))
    }
    update()
    window.addEventListener('focus',update)
    return ()=>window.removeEventListener('focus',update)
  },[enabled])
  return day
}
