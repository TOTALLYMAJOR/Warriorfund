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
