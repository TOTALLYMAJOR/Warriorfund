import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

// Publish only names and official destinations. Keep eligibility rules out of the matcher.
const chapters=['housing-mobility','health-care','insurance-income','education-work','review-help','community']
const preferred={H41:1,H42:1,H43:3,H47:1,V02:1,V03:1,B01:1}

export function buildIndex(){
  const index={}
  for(const chapter of chapters){
    const rows=readFileSync(new URL('../docs/benefits/'+chapter+'.md',import.meta.url),'utf8')
    for(const line of rows.split(/\r?\n/)){
      if(!/^\| [A-Z]\d\d \|/.test(line))continue
      const [,id,title,,,sources]=line.split('|').map(x=>x.trim())
      const links=[...sources.matchAll(/\]\((https:\/\/[^)]+)\)/g)]
      const url=links[preferred[id]??0]?.[1]
      if(index[id]||!url||!title)throw Error('Review source row '+id)
      index[id]=[title,url]
    }
  }
  return index
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const lines=Object.entries(buildIndex()).map(([key,value])=>'  '+JSON.stringify(key)+': '+JSON.stringify(value))
  writeFileSync(new URL('../lib/benefitIndex.json',import.meta.url),'{\n'+lines.join(',\n')+'\n}\n')
}
