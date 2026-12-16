// A matching search or role is never an affirmative answer. Keep the
// safe agency contact even while the optional details are still loading.
/** @param {string} [routeId] */
export function stepFor(family,detail,choice='skip',routeId){
  const safe={text:family.unsure,url:family.url}
  if(choice!=='yes'||family.priority==='Immediate'||family.warning||
    family.hold||family.unresolved.length||detail?.id!==family.id)return safe
  const pick=routeId??(family.routes.length===1?family.routes[0].id:undefined)
  const route=detail.routes.find(item=>item.id===pick)
  return route?.action?{text:route.action,url:route.url}:safe
}
