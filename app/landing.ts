// Only explicit navigation calls this. Normal tabbing and clicks stay quiet.
export function landOn(target:HTMLElement|null|undefined,options?:FocusOptions){
  if(!target)return
  target.focus(options)
  if(target!==document.activeElement||target.hasAttribute('data-landed'))return
  target.setAttribute('data-landed','')
  target.addEventListener('blur',()=>target.removeAttribute('data-landed'),{once:true})
}
