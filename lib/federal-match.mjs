import {discover,workLeave} from './discovery.mjs'
import {exampleFor} from './federal-examples.mjs'
import {audiences,needs,topics} from './federal-needs.mjs'

const fold=text=>text.toLowerCase().replace(/[.’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim()
const fillers=new Set('a an i the we va to for with please of my our me us need help in on or and is am how do can get want are from'.split(' '))
const words=text=>text.split(' ').filter(w=>w&&!fillers.has(w))
const subjects=Object.entries(topics).map(([id,topic])=>({
  id,...topic,aliases:topic.aliases.map(label=>({label,key:fold(label)}))
}))

// Reuse the guide's whole-word intents. The general homeless line (H01)
// is a contact, so take a shelter search to its outreach family instead.
function guideFor(query){
  const {answer,group}=discover(query)
  const {id,source}=answer??{}
  if(id==='crisis')return ['M15']
  if(id==='emergency'||/\bemergency (room|department)\b/.test(query))return ['M08']
  if(id==='shelter')return ['H02','H11']
  if(id==='caregiverDecision')return ['M66']
  if(!id&&workLeave(query))return ['C07']
  if(id==='respite'&&/\btime off from caregiving\b/.test(query))return ['M57','M65']
  if(id==='pendingClaim')return ['P23']
  if(id==='bill')return ['M10']
  if(id==='debt')return ['R15']
  if(id==='pension'&&/\bcheck (a |my )?pension\b/.test(query))return ['P01','P02']
  if(/^(i have |i am having )?(trouble|difficulty) (getting up|climbing|using) (the )?(steps|stairs)$/.test(query))return ['H46','H41','H47']
  if(/^(help )?(with )?paying (a |my )?(family )?caregiver$/.test(query))return ['M66','M57']
  if(/^(help )?(covering |paying for )?(medical travel|travel to (my )?(va )?appointments)( costs)?$/.test(query))return ['M44','M47']
  if(group!=='notice'&&!/\b(died|death|widow|widower|passed away|after a loss)\b/.test(query)){
    if(/\b(cant|cannot|unable to|struggle to|hard to) (climb|use|go up|get up|manage) (my |our |the )?(steps|stairs)\b/.test(query))return ['H46','H41','H47']
    if(/\b(rating (went up|increased|was raised)|higher (disability )?rating|rating increase)\b/.test(query))return ['M22','E06','M69','W01']
    if(/\b(income (dropped|fell|went down|was cut)|lost (my |our )?income|less (income|money coming in)|pay (was cut|went down))\b/.test(query))return ['P01','C11']
    if(/\b(retrain(ing)?|train for (a )?new (job|career)|change (careers|jobs)|switch (careers|jobs))\b/.test(query))return ['W01','E01','C06']
    if(/\b(not (leaving|separating|getting out)|already (have|has) (health|medical) insurance)\b/.test(query))return []
    if(/\b(leaving|separating|left|getting out|get out|discharged)\b/.test(query)&&/\b(without (a )?(job|work)|no (job|work)|unemployed|dont have (a )?(job|work)|havent found (a )?(job|work))\b/.test(query))return ['W20','T06','I04']
    if(/\b(spouse|wife|husband|child|kids|children)\b/.test(query)&&/\b(health (insurance|coverage)|uninsured|medical (insurance|coverage))\b/.test(query))return ['M69','M32']
    if(/\b(drive|driving|take|taking|ride|rides|gas|mileage)\b/.test(query)&&/\b(appointments?|va hospital|va clinic|va care)\b/.test(query))return ['M44','M47']
  }
  const example=exampleFor(query)
  if(example)return example.programs
  if(/^(va )?health ?care$/.test(query))return ['M01']
  if(!id&&/\b(lost (my |a )?(someone|loved one|partner|spouse|parent|wife|husband)|passed away|died|after a loss|widow|widower)\b/.test(query))
    return ['P12','B01','B07','P02','P23','M20']
  if((!id||id==='transition')&&/\b(leav(e|ing)|separat(e|ing) from|left) (the )?(military|service|active duty)\b/.test(query)&&!/\binsurance\b/.test(query))
    return ['W12','T06','I04','W20','M01']
  if(!id&&/\b(lost my job|laid off|out of work)\b/.test(query))return ['W20','W01','C06']
  if(!id&&/\bsurvivors? pay\b/.test(query))return ['P12','P02']
  if(!id&&group!=='notice'){
    if(/\bstay in (my|our) home$/.test(query))return ['H11','M56']
    if(/\b(spouse|wife|husband|partner|parent|mother|father|veteran) (who )?(is (dying|terminally ill)|needs hospice|has (a )?terminal (illness|cancer))\b/.test(query))return ['M60','M59','M65']
    if(/\bi (was|have been|got) (just |recently )?diagnosed with cancer\b/.test(query))return ['M01']
    if(/\b(new disability|newly disabled)\b/.test(query))return ['D01','M01']
    if(/\b(health (has )?changed|changes? in (my |our )?health(?! insurance))\b/.test(query))return ['M01','D01']
    if(/\b(back to|going to|return(ing)? to|start(ing)?) (school|college)\b/.test(query)&&
      !/\b(not|never|no longer|dont|isnt|arent|wont)\b/.test(query))return ['E01','E02','W01']
  }
  if(!id&&/\b(caregiving|caregiver|caring for|taking care of|looking after|needs care)\b/.test(query))
    return /\b(work|working|job)\b/.test(query)?['M66','M57','M65','C07']:['M57','M66','M65']
  return source?[source]:[]
}

// One result per family. Only a specific variant match can suggest a route.
// The ordering tiers describe text relevance, never strength of eligibility.
function searchHit(family,topic,key,terms,guide){
  const exact=family.routes.find(route=>route.id.toLowerCase()===key||fold(route.name)===key)
  if(exact)return {tier:6,reason:exact.name,routeId:exact.id}
  if(fold(family.name)===key)return {tier:6,reason:family.category}
  const guided=family.routes.find(route=>guide.includes(route.id))
  if(guided&&family.priority==='Immediate')return {tier:5,reason:'Immediate help',routeId:guided.id}
  const alias=topic.aliases.find(a=>a.key===key)
  if(alias)return {tier:4,reason:'Matched “'+alias.label+'”'}
  if(guided&&guide.length>1){
    const related=guide[0]==='M66'?{
      M66:'Support for ongoing care at home',M57:'Time away from caregiving',
      M65:'General caregiver support',C07:'Caregiving and time off work',M55:'Choosing who provides care'
    }[family.id]:undefined
    return {tier:3,reason:related??family.category}
  }
  const covers=text=>{
    const list=text.split(' ')
    return terms.length>0&&terms.every(word=>list.includes(word))
  }
  const related=topic.aliases.find(a=>covers(a.key))
  if(related)return {tier:2,reason:'Matched “'+related.label+'”'}
  if(covers(fold(family.name)))return {tier:2,reason:family.category}
  const route=family.routes.find(r=>covers(fold(r.name)))
  if(route)return {tier:2,reason:route.name}
  if(guided)return {tier:1,reason:family.category,routeId:guided.id}
  if(covers(fold(family.question))||covers(fold(family.category)))return {tier:1,reason:family.category}
}

/** @returns {Array<{id:string,reason:string,routeId?:string}>} */
export function matchFamilies(families,{query='',need='',audience='',guardedOnly=false}={}){
  const raw=query.trim().slice(0,160)
  const key=fold(raw)
  if(raw&&!key)return []
  const terms=words(key)
  const guide=key?guideFor(key):[]
  if(/^(va |a |my )?appeals?$/.test(key))return []
  const subject=needs.find(n=>n.id===need)
  const person=audiences.find(a=>a.id===audience)
  const byId=new Map(families.map(f=>[f.id,f]))
  const results=[]
  for(const topic of subjects){
    const {id}=topic
    const family=byId.get(id)
    if(!family)continue
    const guarded=Boolean(family.hold||family.unresolved.length)
    if(guardedOnly&&!guarded)continue
    const outside=need&&!topic.needs.includes(need)
    if(outside&&(!key||family.priority!=='Immediate'))continue
    const hit=key?searchHit(family,topic,key,terms,guide):{tier:0,reason:subject?.label||family.category}
    if(!hit||outside&&hit.tier<4)continue
    // A distress phrase can contain the word “die”. Keep death benefits out of crisis results.
    if(guide[0]==='M15'&&id!=='M15'&&!(id==='M17'&&hit.tier>=4))continue
    const boost=Boolean(!guarded&&person&&topic.audiences.includes(audience))
    const reason=boost?hit.reason+' · '+person.label:hit.reason
    const match={id,reason}
    if(hit.routeId&&hit.routeId!==id)match.routeId=hit.routeId
    const primary=Boolean(need&&topic.needs[0]===need)
    const position=guide.indexOf(hit.routeId??id)
    results.push({tier:hit.tier,position:position<0?guide.length:position,boost,primary,match})
  }
  // A role is a tie-breaker. Preserve the editorial order for equal matches.
  return results.sort((a,b)=>b.tier-a.tier||a.position-b.position||
    Number(b.boost)-Number(a.boost)||Number(b.primary)-Number(a.primary)).map(r=>r.match)
}
