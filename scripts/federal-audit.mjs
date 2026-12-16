// Build the audit from the reviewed Markdown. Never rewrite the web index or the original research.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const base=new URL('../docs/benefits/',import.meta.url)
const dimensions=['eligibility','documents','application','value','timing','interaction','review','source']
const primary={H41:1,H42:1,H43:3,H47:1,V01:2,V02:1,V03:1,B01:1}
const links=text=>Array.from(text.matchAll(/\]\((https:\/\/[^)]+)\)/g),m=>m[1])
const read=doc=>readFileSync(new URL(doc+'.md',base),'utf8')
const cells=l=>l.split('|').slice(1,-1).map(s=>s.trim())
const table=doc=>read('federal/'+doc).split(/\r?\n/).filter(l=>l.startsWith('| ')).slice(1).map(cells)
const validFederal=url=>assert.match(new URL(url).origin,/^https:\/\/[\w.-]+\.(gov|mil)$/)
const unique=(rows,key)=>{const result=new Map(rows.map(r=>[r[key],r]));assert.equal(rows.length,result.size,'Repeated '+key);return result}
const asOf='2026-12-16'
export function buildAudit(){
  const originals=['housing-mobility','health-care','insurance-income','education-work','review-help','community']
    .flatMap(doc=>read(doc).split(/\r?\n/).filter(l=>/^\| [A-Z]\d\d \|/.test(l)).map(l=>{
      const [id,name,requirement,action,sources]=cells(l)
      return {id,name,requirement:requirement.replaceAll('**',''),action:action.replaceAll('**',''),url:links(sources)[primary[id]??0]}
    }))
  const records=unique(originals,'id')
  const additions=['additions','agency','evidence'].flatMap(doc=>table(doc).map(([id,canonical,name,status,requirement,action,link])=>{
    const url=links(link)[0]
    validFederal(url)
    const rationale=status==='Added'?'Federal finding from the agency review.':status==='Evidence'?'Additional evidence only.':'Separate military procedure.'
    return {id,canonical,name,status,requirement,action,url,rationale}
  }))
  const all=unique([...originals,...additions],'id')
  const decisions=unique(table('decisions').map(([id,name,status,canonical,rationale])=>{
    assert.equal(records.get(id)?.name,name,id)
    return {id,status,canonical,rationale}
  }),'id')
  const owner=new Map()
  const matrix=['housing','health','income','work','expansion'].flatMap(doc=>table(doc).map(row=>{
    assert.equal(row.length,15,'Invalid columns in '+row[0])
    const [id,name,authority,category,ids]=row
    const codes=row.slice(5,13),[score,gap]=row.slice(13)
    assert.ok(name&&gap&&authority&&category&&codes.every(v=>['D','P','G','-'].includes(v)),id)
    assert.equal(codes.at(-1),'D',id)
    const expected=100*codes.filter(v=>v==='D').length/codes.filter(v=>v!=='-').length
    assert.equal(score,expected.toFixed(1)+'%',id+' score')
    assert.equal(ids.split(' ')[0],id)
    for(const key of ids.split(' ')){
      assert.ok(all.has(key)&&!owner.has(key),'Unknown or reused ID '+key)
      validFederal(all.get(key).url)
      owner.set(key,id)
    }
    const origin=records.has(id)?'Existing':'Added'
    if(origin==='Added')assert.equal(all.get(id).name,name,id)
    return {id,name,category,authority,origin,ids,...Object.fromEntries(dimensions.map((k,i)=>[k,codes[i]])),gap,url:all.get(id).url}
  }))
  const families=unique(matrix,'id')
  const lineage=originals.map(record=>{
    const {id}=record,canonical=owner.get(id)??'—'
    const decision=decisions.get(id)
    if(decision){
      assert.equal(decision.canonical,canonical,id+' inconsistent disposition')
      assert.equal(['Outside','Contact','Process'].includes(decision.status),canonical==='—',id)
      return {...record,...decision}
    }
    assert.ok(families.has(canonical),'Unclassified '+id)
    return {...record,canonical,status:canonical===id?'Primary':'Variant',
      rationale:canonical===id?'Reference entry for this family.':'Separate condition or component of '+families.get(canonical).name+'.'}
  }).concat(additions)
  for(const row of lineage){
    assert.ok(row.name&&row.requirement&&row.action&&row.rationale&&row.url,row.id)
    assert.equal(owner.get(row.id)??'—',row.canonical,row.id)
    if(row.status==='Added'||row.status==='Primary')assert.equal(row.id,row.canonical)
  }
  const benchmarks=table('benchmarks').map(([catalog,item,canonical,assessment,link])=>{
    const url=links(link)[0]
    validFederal(url)
    for(const key of canonical.split(' '))assert.ok(key==='—'||all.has(key),key)
    if(['Existing','Added','Expanded'].includes(assessment)){
      const origins=new Set(canonical.split(' ').map(k=>families.get(k)?.origin))
      assert.ok(!origins.has(undefined),item)
      assert.equal(assessment,origins.size===2?'Expanded':[...origins][0],item)
    }
    return {catalog,item,canonical,assessment,url}
  })
  return {asOf,matrix,lineage,benchmarks}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=buildAudit()
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n',{flag:'wx'})
  console.log(data.matrix.length+' families, '+data.lineage.length+' evidence records, '+data.benchmarks.length+' comparisons')
}
