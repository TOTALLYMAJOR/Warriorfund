// Local research export only. Never write to the web index or collect user profiles.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {buildAudit} from './federal-audit.mjs'

const root=new URL('../docs/benefits/federal/discovery/',import.meta.url)
const books=['home','care','income','work']
const fields=['eligibility','documents','application','value','timing','interaction','review','source']
const labels={
  'Priority':'priority','Caution':'hold','Question':'question','If unsure':'unsure',
  'Screen':'screen','Action':'action',
  'Prepare privately':'documents','Timing':'timing','Coordination':'interaction',
  'Value':'value','If something goes wrong':'review','Grades':'grades',
  'Evidence':'evidence','Still to verify':'check'
}
const nonempty=value=>typeof value==='string' && value.trim().length>0
const priorities=['Immediate','Time-sensitive','Standard']
const marks=['G','P','D']
const check=(value,id)=>assert.ok(value,'Invalid discovery field on '+id)

export function readResearch(){
  const sources=[], rows=[]
  for(const book of books){
    const doc=readFileSync(new URL(book+'.md',root),'utf8').replaceAll('\r','')
    for(const block of doc.split('\n## ').slice(1)){
      const [heading,...content]=block.trim().split('\n')
      const [id,name]=heading.split(' · ')
      const row={id,name,hold:''}
      const seen=new Set()
      for(const line of content.filter(Boolean)){
        const match=/^- \*\*([^*]+)\*\* (.+)$/.exec(line)
        const key=match && labels[match[1]]
        check(typeof key==='string' && !seen.has(key),heading+' '+line.slice(0,24))
        seen.add(key)
        row[key]=match[2].trim()
      }
      check(row.evidence,id)
      row.refs=row.evidence.split(' · ').map((link,i)=>{
        const parts=/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(link)
        check(parts,id+' citation '+i)
        const ref=id+'-'+i
        sources.push({ref,title:parts[1],url:parts[2]})
        return ref
      })
      delete row.evidence
      rows.push(row)
    }
  }
  return {rows,sources}
}

function count(strings){
  const grades=strings.join('')
  return Object.fromEntries([...marks,'-'].map(c=>[c,grades.split(c).length-1]))
}

export function measure(rows){
  const before=count(rows.map(r=>r.baseline)), after=count(rows.map(r=>r.grades))
  const applicable=after.D+after.G+after.P
  const byField=Object.fromEntries(fields.map((field,i)=>[field,{
    before:count(rows.map(r=>r.baseline[i])),after:count(rows.map(r=>r.grades[i]))
  }]))
  return {applicable,before,after,byField,complete:rows.filter(r=>!/[GP]/.test(r.grades)).length}
}

export function buildDiscovery(input=readResearch()){
  const {asOf,matrix,lineage}=buildAudit()
  const routes=new Map(lineage.map(r=>[r.id,r]))
  const byId=new Map(input.rows.map(r=>[r.id,r]))
  assert.equal(byId.size,input.rows.length,'Repeated family')
  assert.equal(byId.size,matrix.length,'Different family count')
  const sources=new Map(input.sources.map(s=>[s.ref,s]))
  const used=new Set()
  assert.equal(sources.size,input.sources.length,'Repeated citation key')
  const families=matrix.map(original=>{
    const {id,category,authority}=original
    const r=byId.get(id)
    check(r && original.name===r.name,id)
    for(const k of Object.values(labels)){
      if(k==='hold' || k==='evidence')continue
      if((k==='screen' || k==='action') && !(k in r))continue
      check(nonempty(r[k]),id+' '+k)
    }
    check(r.hold==='' || nonempty(r.hold),id+' caution')
    check(priorities.includes(r.priority) && r.question.endsWith('?'),id)
    check(r.grades.length===fields.length,id)
    const baseline=fields.map(k=>original[k]).join('')
    for(const [i,k] of fields.entries()){
      const c=r.grades[i], old=baseline[i]
      check(old==='-' ? c==='-' : marks.includes(c) && marks.indexOf(c)>=marks.indexOf(old),id+' '+k)
    }
    check((r.value==='-')===(original.value==='-'),id+' value')
    const linked=new Map()
    for(const ref of r.refs){
      const citation=sources.get(ref)
      check(citation && ref.startsWith(id+'-') && !used.has(ref),id+' '+ref)
      const {title,url}=citation
      const dest=new URL(url)
      check(nonempty(title) && dest.protocol==='https:' && /^https:\/\/[\w.-]+\.(gov|mil)$/.test(dest.origin) &&
        !dest.username && !dest.password,id+' federal source')
      if(!linked.size)check(url===original.url && title==='Base',id+' base citation')
      if(!linked.has(url))linked.set(url,{title:title==='Base'?original.name:title,url})
      used.add(ref)
    }
    check(linked.size,id)
    const evidenceIds=original.ids.split(' ')
    const primary=routes.get(id)
    check(primary?.canonical===id && evidenceIds.every(key=>routes.get(key)?.canonical===id),id)
    // Keep alternate paths distinct. A spouse's evidence must never become a child's test.
    const paths=[primary,...evidenceIds.map(k=>routes.get(k)).filter(x=>x.status==='Variant')]
      .map(record=>{
        const {id:key,name,url}=record
        const screen=key===id && r.screen ? r.screen : record.requirement
        const action=key===id && r.action ? r.action : record.action
        check(nonempty(screen) && nonempty(action) && /^https:\/\/[\w.-]+\.(gov|mil)\//.test(url),key)
        // Urgent actions take precedence over any screening or prior instructions.
        const first=r.priority==='Immediate' || (r.hold && key===id) ? r.unsure : action
        return {id:key,name,screen,action:first,url}
      })
    const screen=paths.length===1 ? paths[0].screen : paths[0].name+'. '+paths[0].screen
    const action=paths.length===1 ? paths[0].action : r.unsure
    const {refs,...entry}=r
    return {...entry,category,authority,evidenceIds,baseline,screen,action,routes:paths,
      sources:[...linked.values()],unresolved:fields.filter((k,i)=>/[PG]/.test(r.grades[i]))}
  })
  assert.equal(used.size,sources.size,'Orphan citation')
  const expected=lineage.filter(r=>['Primary','Added','Variant'].includes(r.status)).map(r=>r.id)
  assert.deepEqual(families.flatMap(r=>r.routes.map(x=>x.id)).sort(),expected.sort(),'Lost or repeated route')
  return {asOf,mode:'guidance-only',fields,coverage:measure(families),families}
}

// Deliberately returns only the next contact or action. A negative or missing response
// does not rule out another claimant, route or exception within a family.
export function nextStep(row,choice='unsure',routeId){
  assert.ok(['yes','no','unsure','skip'].includes(choice),'Invalid choice')
  const route=row.routes.find(x=>x.id===routeId)
  assert.ok(routeId===undefined || route,'Unknown route for this family')
  const useRoute=choice==='yes' && row.priority!=='Immediate' && !row.hold
  const next=useRoute ? route?.action ?? row.action : row.unsure
  const url=useRoute && route ? route.url : row.sources[0].url
  return {id:row.id,mode:'guidance-only',next,url,check:row.check,hold:row.hold,
    alternatives:row.routes.map(({id,name})=>({id,name})),sources:row.sources}
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=buildDiscovery()
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n',{flag:'wx'})
  console.log(JSON.stringify({families:data.families.length,...data.coverage},null,2))
}
