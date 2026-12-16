// Local, dated guidance. Overlay decisions on the frozen first enrichment, never user data.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {buildDiscovery,measure} from './federal-discovery.mjs'

const folder=new URL('../docs/benefits/federal/discovery/',import.meta.url)
const sections=['review','documents','timing','value','eligibility','hold']
const text=x=>typeof x==='string' && x.trim().length>0

export function readDecisions(){
  const decisions=[]
  for(const field of sections){
    const lines=readFileSync(new URL(field+'.md',folder),'utf8').split(/\r?\n/)
    const start=lines.indexOf('| Family | Result | Guidance | Federal evidence |')
    assert.ok(start>=0 && lines[start+1]==='|---|---|---|---|',field+' table')
    for(const line of lines.slice(start+2).filter(text)){
      const cells=line.split('|')
      assert.ok(cells.length===6 && !cells[0] && !cells[5],field+' malformed row '+line.slice(0,30))
      const [,id,result,guidance,links]=cells.map(s=>s.trim())
      const sources=links.split(' · ').map(link=>{
        const parts=/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(link)
        assert.ok(parts,id+' '+field+' citation '+link)
        return {title:parts[1],url:parts[2]}
      })
      decisions.push({id,field,result,guidance,sources})
    }
  }
  return decisions
}

export function buildReview(entries=readDecisions()){
  const data=buildDiscovery()
  const rows=new Map(data.families.map(r=>[r.id,r]))
  const pending=new Set()
  for(const r of rows.values()){
    r.auditGrades=r.baseline
    r.baseline=r.grades
    for(const field of r.unresolved)pending.add(r.id+'.'+field)
    if(r.hold)pending.add(r.id+'.hold')
  }
  const decisions=entries.map(d=>{
    const {id,field,result,guidance,sources}=d
    const key=id+'.'+field
    assert.ok(pending.delete(key),'Unexpected or repeated decision '+key)
    const r=rows.get(id)
    const caution=field==='hold'
    const target=field==='eligibility'?'screen':field
    const prior=r[target]
    assert.ok((caution?['K','R']:['D','P']).includes(result),key+' result')
    assert.ok(text(guidance) && guidance!==prior && sources.length,key+' evidence')
    assert.equal(new Set(sources.map(s=>s.url)).size,sources.length,key+' duplicate citation')
    for(const s of sources){
      const url=new URL(s.url)
      assert.ok(text(s.title) && /^https:\/\/[\w.-]+\.(gov|mil)\//.test(s.url) &&
        !url.username && !url.password && url.protocol==='https:',key+' federal URL')
      if(!r.sources.some(x=>x.url===s.url))r.sources.push(s)
    }
    if(caution){
      // Keep conservative actions, even when the source conflict is resolved.
      r.hold=result==='K'?guidance:''
      // Do not show the original unqualified invoice instruction beside conflicting evidence.
      if(id==='B18')r.documents=guidance
      r.check=guidance+' '+r.check
    }else{
      r[target]=guidance
      if(target==='screen')r.routes[0].screen=guidance
      const grades=[...r.grades]
      grades[data.fields.indexOf(field)]=result
      r.grades=grades.join('')
    }
    return {...d,prior}
  })
  assert.equal(pending.size,0,'Missing decisions '+[...pending].join(', '))
  for(const r of rows.values())r.unresolved=data.fields.filter((field,i)=>r.grades[i]==='P')
  return {...data,coverage:measure(data.families),decisions}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=buildReview()
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n',{flag:'wx'})
  console.log(JSON.stringify({families:data.families.length,decisions:data.decisions.length,
    holds:data.families.filter(r=>r.hold).length,...data.coverage},null,2))
}
