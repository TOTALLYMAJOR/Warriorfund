// Regenerate the two browser projections from the same reviewed records.
// Never send research history, old guidance or unconfirmed actions to the client.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {buildReview} from './federal-review.mjs'

const cautions={
  V01:'At exactly 30 years, the replacement rule and form wording differ. Ask VA for a written decision before buying.',
  M08:'Get emergency care first. Notification, payment and filing are separate. Ask VA which dates and exceptions apply.',
  E22:'The age rules differ at 62. Ask VA for a determination before committing to training or paying a provider.',
  B18:'The invoice instructions differ. Keep the invoice and ask cemetery staff what to submit before interment.'
}
const missing={
  documents:'which documents to bring',
  timing:'which time limits apply',
  review:'who can review a problem and how to reach them'
}

function warningFor(row){
  if(row.hold){
    assert.ok(cautions[row.id],'Write a visitor safeguard for '+row.id)
    return cautions[row.id]
  }
  if(row.id==='M15'&&row.unresolved.includes('review'))
    return 'If the call fails, text 838255. For immediate danger call 911. A formal review process for a failed connection is unconfirmed.'
  return row.unresolved.length?'Ask the agency '+row.unresolved.map(k=>{
    assert.ok(missing[k],'Unknown safeguard '+k)
    return missing[k]
  }).join(' and ')+'.':''
}

export function projectReview({asOf,families:rows}){
  const guidance={}
  const families=rows.map(row=>{
    const {id,name,question,category,priority,authority,unsure,sources,unresolved,hold}=row
    const warning=warningFor(row)
    const allow=!warning&&priority!=='Immediate'
    const routes=row.routes.map(({id,name,url,screen,action})=>({
      id,name,url,...(allow?{screen,action}:{})
    }))
    for(const {url} of [...routes,...sources])
      assert.match(url,/^https:\/\/[\w.-]+\.(gov|mil)\//)
    // Only show family context when its scope is clear. A variant is not a
    // separate award or proof that the primary route's rules apply.
    const context={}
    if(!warning){
      for(const key of ['documents','timing','interaction','review','value']){
        if(!row[key]||row[key]==='-')continue
        // Keep calculation instructions and rate examples out of discovery.
        if(key==='value'&&(/\$|\d+%/.test(row[key])||['M55','R15','W21'].includes(id)))continue
        context[key]=id==='M57'&&key==='timing'
          ?row[key].replace('Confirm the benefit route before counting days.','Ask VA which respite care rules apply to you and how many days you can use.')
          :row[key]
      }
    }
    guidance[id]={id,sources,routes,...context}
    return {id,name,category,authority,priority,question,unsure,url:sources[0].url,
      unresolved,hold:!!hold,warning,routes:routes.map(({id,name})=>({id,name}))}
  })
  return {catalog:{asOf,families},guidance}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const projections=projectReview(buildReview())
  for(const [name,content] of Object.entries(projections))
    writeFileSync(new URL('../lib/federal-'+name+'.generated.json',import.meta.url),JSON.stringify(content)+'\n')
}
