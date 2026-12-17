import {needs,topics} from './federal-needs.mjs'

// Comparison links describe shared subjects, never entitlement or compatibility.
// Both records retain their own guidance and official sources.
const comparisons=[
  ['M57','M66','C07'],['M66','M69'],['M59','M60'],['M56','M57'],
  ['H02','H11'],['H41','H42','H43'],['P12','P02'],['P23','B07','B01'],
  ['E01','E02','W01'],['E06','E07'],['W12','W10','W20'],['I04','T06']
]

// Topic membership is a browsing aid only. Keep flags and route data on each family.
export function relatedPrograms(family,families){
  const preferred=comparisons.filter(row=>row.includes(family.id)).flat()
  const interests=topics[family.id].needs
  return families.flatMap(other=>{
    if(other.id===family.id)return []
    const common=interests.filter(id=>topics[other.id].needs.includes(id))
    if(!common.length)return []
    const priority=preferred.indexOf(other.id)
    const reason=needs.find(n=>n.id===common[0]).label
    const rank=priority>=0?priority:100+(other.warning?40:0)+(other.priority==='Immediate'?20:0)
      +(family.category===other.category?0:8)-common.length
    return [{id:other.id,reason,rank}]
  }).sort((a,b)=>a.rank-b.rank||a.id.localeCompare(b.id))
}

// Stable answer keys keep plain-language wording independent of program ranking.
// Order is for exploration only. In particular, separation alone says nothing about income.
const areas={
  mobility:['H46','M47','M44','V05','H41'],
  travel:['M44','M47','M57'],
  care:['M57','M66','P04','H46'],
  break:['M57','M66','M65','C07'],
  leave:['C07','M57','M66','M65'],
  support:['M66','M57','M65','C07'],
  costs:['P01','C11'],
  coverage:['M69','E06','M32'],
  dependents:['E06','M69','M22','M32'],
  study:['E06','E01','M69'],
  familyWork:['C06','E06','M69'],
  survivor:['P12','P02','B07','P23'],
  funeral:['B07','B01','P23','P12'],
  pending:['P23','P12','B07'],
  leaving:['W20','T06','I04','E01'],
  training:['W01','E01','C06'],
  rated:['M22','E06','M69','W01'],
  applied:['D01'],unfiled:['D01']
}
/** @param {string[]} answers */
export function shortlist(answers){
  const [role,context,detail,goal]=answers
  if(answers.length!==4)return []
  const isCarer=role==='carer'
  const isFamily=role==='family'
  const leaving=context==='leaving'
  const focus=goal==='work'?(leaving?'leaving':detail==='rated'?'training':'work'):goal
  const extras=key=>areas[key]??[]
  let selected=extras(focus)
  if(focus==='work')selected=['C06','E01','W01','W20']
  if(role==='loss'){
    const other=detail==='paid'?['B07']:detail==='claim'?['P23']:detail==='planning'?['B01']:[]
    const defaults=context==='parent'?['P12','B07','P23']:areas.survivor
    selected=[...selected,...other,...defaults]
    if(context==='parent')selected=selected.filter(id=>!['P02','E06','M69','M32'].includes(id))
  }else if(isCarer){
    const related=detail==='driving'?areas.travel:detail==='working'?areas.leave:areas.break
    selected=[...selected,...related,...areas.support,...(context==='partner'?areas.coverage:[])]
  }else if(isFamily){
    selected=[...selected,...(context==='child'?areas.study:areas.coverage),...(detail==='rated'?areas.rated:[])]
  }else{
    const needs=detail==='help'?areas.care:detail==='family'?areas.dependents:detail==='rated'&&goal!=='unsure'?['M22','W01']:extras(detail)
    if(leaving&&['costs','unsure'].includes(goal))selected=areas.leaving
    if(context==='serving'&&goal==='costs')selected=['E01','I04']
    selected=[...selected,...needs,...(leaving?areas.leaving:context==='serving'?['E01','I04']:[])]
  }
  return [...new Set(selected)]
}
