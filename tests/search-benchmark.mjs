import {readFileSync} from 'node:fs'

const baseline=readFileSync(new URL('../docs/benefits/observations.md',import.meta.url),'utf8')
export const queries=baseline.split('## Search benchmark')[1].split('## Screen measurements')[0]
  .split('\n').filter(line=>line.startsWith('| ')).slice(1).map(line=>line.split('|')[1].trim())

export const expected=[
  'adaptation','auto','insurance','adaptive-sports','purchase','care','family','statement','review',
  'housing','housing','shower','portable','temporary','equipment','lift','replacement','adaptive-sports','insurance','stipend','respite','travel','dental','bill','care','review','appeal','rent','loan',
  'shower','temporary','specialHome','insurance','valife','vmli','coverage','stipend','rent','voucher','education','work','dic','pension','burial','dog','clothing','ride','prosthetics','transition'
]
