'use client'

import {useRef} from 'react'
import {Phone, X} from 'lucide-react'

// Native commands cover the first tap before hydration. Keep the handlers for older browsers.
const helpId='urgent-help'
const dialogCommand=(command:'show-modal'|'close')=>({command,commandfor:helpId})

export default function UrgentHelp(){
  const box=useRef<HTMLDialogElement>(null)
  return <>
    <button className="urgentTrigger" aria-haspopup="dialog" {...dialogCommand('show-modal')}
      onClick={event=>{event.preventDefault();box.current?.showModal()}}>
      <Phone size={16} aria-hidden/>Urgent help
    </button>
    <dialog id={helpId} className="visitDialog" ref={box} aria-labelledby="help-heading">
      <div className="visitTitle">
        <h2 id="help-heading">Urgent help in the US</h2>
        <button {...dialogCommand('close')} aria-label="Close urgent help"
          onClick={event=>{event.preventDefault();box.current?.close()}}><X aria-hidden/></button>
      </div>
      <div className="helpLines">
        <a href="tel:911">Immediate danger or emergency<strong>Call 911</strong></a>
        <a href="tel:988">Veterans Crisis Line<strong>Call 988, then press 1</strong></a>
        <a href="sms:838255">Prefer to text the crisis line?<strong>Text 838255</strong></a>
        <a href="tel:8774243838">Nowhere to stay or at risk of losing housing<strong>Call VA at 877-424-3838</strong></a>
      </div>
      <a className="crisisChat" href="https://www.veteranscrisisline.net/" target="_blank" rel="noopener noreferrer">Visit the Veterans Crisis Line for chat <span className="sr-only">(opens in a new tab)</span></a>
    </dialog>
  </>
}
