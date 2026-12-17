export type Answers=Record<string,string>
export type Question={
  key:string
  title:string
  hint?:string
  choices:Record<string,string>
  when?:(a:Answers)=>boolean
}
export type Program={
  id:string
  name:string
  why:string
  steps:string[]
  source:string
  hold?:string
  fields:Record<string,string>
}
export type Estimate={hold:string}|{amount:number, gap:number|null, lines:string[]}
export type Policy={
  version:string
  from:string
  through:string
  sources:Record<string,string>
  questions:Question[]
  screen:(a:Answers)=>Program[]
  calculate:(program:Program,answers:Answers,values:Record<string,number>)=>Estimate
}

// Replay the current branch. Ignore hidden fields, abandoned branches and invalid choices.
export function decide(policy:Policy,raw:Answers){
  const answers:Answers={}
  const history:Question[]=[]
  for(const q of policy.questions){
    if(q.when&&!q.when(answers))continue
    if(!Object.hasOwn(q.choices,raw[q.key]))return {question:q,answers,history,programs:[] as Program[]}
    answers[q.key]=raw[q.key]
    history.push(q)
  }
  return {question:undefined,answers,history,programs:policy.screen(answers)}
}

// Amounts stay in integer cents. Counts are separate from financial inputs.
export function estimate(policy:Policy,answers:Answers,id:string,raw:Answers,day:string):Estimate{
  const state=decide(policy,answers)
  const program=state.programs.find(p=>p.id===id)
  if(!program)return {hold:'Complete the questions for this option first.'}
  if(program.hold)return {hold:program.hold}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||day<policy.from||day>policy.through)
    return {hold:'Check the latest rates and rules with VA before estimating.'}
  const values:Record<string,number>={}
  for(const [key,label] of Object.entries(program.fields)){
    const s=(raw[key]??'').trim()
    if(!s)return {hold:'Still needed — '+label+'. Leave unknown amounts blank.'}
    if(key==='hours'&&!/^\d{1,4}(\.\d{1,2})?$/.test(s))return {hold:'Enter installation hours as a number with up to two decimal places.'}
    if(!/^\d{1,9}(\.\d{1,2})?$/.test(s))return {hold:label+' needs a nonnegative dollar amount with up to nine digits and two decimal places. Leave out commas.'}
    values[key]=Math.round(Number(s)*100)
  }
  return policy.calculate(program,state.answers,values)
}
export function summary(policy:Policy,p:Program,result:Estimate){
  const usd=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100)
  return [p.name,p.why,policy.version,'Planning only. VA confirms eligibility, allowable costs and payment.',
    ...('hold' in result?[result.hold]:['Estimated upper limit '+usd(result.amount),...(result.gap===null?(p.id.startsWith('H')?['Project gap unknown']:[]):['Minimum project gap '+usd(result.gap)]),...result.lines]),
    ...p.steps,p.source,...Object.entries(policy.sources).map(([name,url])=>name+' — '+url)]
}
