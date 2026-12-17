import type {Answers,Policy,Program} from './decision'

const grants='https://www.va.gov/housing-assistance/disability-housing-grants/'
const hisa='https://www.prosthetics.va.gov/psas/HISA2.asp'
const cfr='https://www.govinfo.gov/content/pkg/CFR-2025-title38-'
const ordinary=(a:Answers)=>a.need!=='portable'
const medical=(a:Answers)=>ordinary(a)&&a.need!=='major'&&['own','family','rent'].includes(a.home)
const grant=(a:Answers)=>ordinary(a)&&['own','family','temp'].includes(a.home)
const known=(a:Answers)=>grant(a)&&(a.grant==='sha'||(a.grant==='sah'&&a.home!=='family'))
const eligibleHistory=(a:Answers)=>known(a)&&a.uses!=='unknown'&&a.uses!=='6'&&(a.uses==='0'||a.tra==='yes'||a.tra==='no')
const prescribed=(a:Answers)=>medical(a)&&a.medical==='yes'&&(a.home==='own'||a.permission==='yes')
const unsure={unknown:'Not sure'}
const yesNo={yes:'Yes',no:'No',...unsure}
const caps={sah:13304200,sha:2665400,tempSah:5358500,tempSha:956800}
const usd=(c:number)=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const half=(c:number)=>Math.floor(c/2)
const cost='Cost of eligible changes only'
const basis='Original home and necessary land cost'
const debt='Unpaid acquisition balance (enter 0 if paid off)'

export const housing:Policy={
  version:'Housing · FY 2027 · reviewed December 16, 2026',
  from:'2026-10-01',through:'2027-09-30',
  sources:{
    'VA disability housing grants':grants,
    'VA home improvements':hisa,
    'FY 2027 limits':'https://www.govinfo.gov/content/pkg/FR-2026-11-17/pdf/2026-23354.pdf',
    'Project calculations · 38 CFR 36.4402':cfr+'vol2/pdf/CFR-2025-title38-vol2-sec36-4402.pdf',
    'HISA lifetime limits · 38 CFR 17.3105':cfr+'vol1/pdf/CFR-2025-title38-vol1-sec17-3105.pdf',
    'HISA applications · 38 CFR 17.3120':cfr+'vol1/pdf/CFR-2025-title38-vol1-sec17-3120.pdf',
    'HISA payments · 38 CFR 17.3130':cfr+'vol1/pdf/CFR-2025-title38-vol1-sec17-3130.pdf'
  },
  questions:[
    {key:'need',title:'What would make home easier?',choices:{entry:'Getting inside or using stairs',bath:'A safer bathroom',existing:'Other changes to an existing home',major:'Building or buying a home',portable:'A removable ramp or lift',...unsure}},
    {key:'home',title:'Whose home is it?',hint:'For a permanent move, choose who will own it. Choose rent if you lease your primary home.',when:ordinary,
      choices:{own:'I own it or will own it',family:'Family owns it · my permanent home',temp:'Staying temporarily in a family-owned home',rent:'I rent my main home',...unsure}},
    {key:'medical',title:'Has VA prescribed the change for your main home?',hint:'For Home Improvements and Structural Alterations (HISA), confirm medical eligibility and a VA prescription. Routine repairs and new construction do not count.',when:medical,choices:yesNo},
    {key:'permission',title:'Do you have notarized permission from the owner?',when:a=>medical(a)&&a.home!=='own'&&a.medical==='yes',choices:yesNo},
    {key:'tier',title:'Which HISA level did VA confirm?',hint:'The higher level can include service-connected work or one qualifying service-connected rating of at least 50% for other work. Don’t combine ratings. Ask VA about special cases.',when:prescribed,choices:{high:'Higher level',low:'Standard level',...unsure}},
    {key:'era',title:'When did you first apply for HISA?',hint:'If your level changed, choose Not sure until VA confirms the applicable limit.',when:a=>prescribed(a)&&a.tier!=='unknown',choices:{modern:'May 5, 2010 or later',legacy:'Before May 5, 2010',...unsure}},
    {key:'upgrade',title:'Which higher limit did VA confirm?',hint:'A later disability change can affect the limit for a pre-2010 application.',when:a=>prescribed(a)&&a.tier==='high'&&a.era==='legacy',choices:{old:'$4,100',new:'$6,800 after a change',...unsure}},
    {key:'grant',title:'Has VA confirmed a disability housing grant?',hint:'Specially Adapted Housing (SAH) and Special Home Adaptation (SHA) have different disability rules. A rating alone does not decide this.',when:grant,
      choices:{sah:'VA confirmed SAH',sha:'VA confirmed SHA',unknown:'No decision or not sure'}},
    {key:'condition',title:'Which best describes the service-connected need?',hint:'Optional. This helps you decide what to ask VA. No diagnosis or records needed.',when:a=>grant(a)&&a.grant==='unknown',
      choices:{mobility:'Severe loss of limb use, vision loss or ALS',hands:'Loss of use of both hands or breathing injury',burn:'Severe burns',unknown:'Other or not sure'}},
    {key:'uses',title:'How many uses has VA counted?',hint:'Include temporary grants and any counted advances. Ask VA for a reconciled history if you changed programs or had a disaster repair.',when:known,
      choices:{'0':'None','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6',...unsure}},
    {key:'tra',title:'Did any use include a temporary grant?',hint:'Check your Temporary Residence Adaptation (TRA) history. If VA hasn’t resolved it, choose Not sure.',when:a=>known(a)&&['1','2','3','4','5'].includes(a.uses),choices:yesNo},
    {key:'project',title:'What is the SAH project?',when:a=>eligibleHistory(a)&&a.grant==='sah'&&a.home==='own',
      choices:{remodel:'Remodel a home I already own',build:'Build and acquire land together',lot:'Build on land I already own',adapted:'Acquire an already suitable home',...unsure}},
    {key:'project',title:'What is the SHA project?',when:a=>eligibleHistory(a)&&a.grant==='sha'&&a.home!=='temp',
      choices:{changes:'Make necessary adaptations',adapted:'Acquire a home already adapted',...unsure}}
  ],
  screen,calculate
}

function screen(a:Answers):Program[]{
  const equipment:Program={id:'H47',name:'Removable access equipment',why:'A portable ramp or lift follows a separate equipment review.',source:'https://www.prosthetics.va.gov/',
    steps:['Ask your VA care team for a Prosthetics assessment before buying. Bring measurements and describe where access is difficult.'],fields:{},hold:'Equipment support needs an assessment. No grant amount assumed.'}
  if(a.need==='portable')return [equipment]
  const programs:Program[]=[]
  if(medical(a)||a.home==='unknown'||a.home==='rent'){
    const hold=!medical(a)?'Confirm an existing primary residence and medically necessary alterations. HISA excludes new construction.':
      a.medical!=='yes'?'Confirm VA medical eligibility and get a VA prescription first.':
      a.home!=='own'&&a.permission!=='yes'?'Get notarized owner permission first.':
      !prescribed(a)||a.tier==='unknown'||a.era==='unknown'||a.upgrade==='unknown'?'Confirm the HISA level and first application date with VA.':undefined
    programs.push({id:'H46',name:'Home improvements · HISA',source:hisa,hold,
      why:'Permanent, medically necessary changes such as a fixed ramp or roll-in shower may qualify at your main residence.',
      fields:{cost,paid:'Total HISA used, including pre-discharge use (0 if none)'},
      steps:['Exclude expenses already paid by another grant. Ask VA Prosthetics to confirm your lifetime balance and prescription before starting work.',
        ...(a.home!=='own'?['Include the owner’s signed, notarized consent.']:['Include your signed ownership statement.']),
        'Gather VA Form 10-0103, the prescription, an itemized estimate and a color photo before work. Keep receipts and an after photo. Ask VA when your 60-day final payment request period starts.']})
  }
  if(a.home!=='rent'){
    const temp=a.home==='temp'
    const sha=a.grant==='sha'
    const id=temp?'H43':sha?'H42':'H41'
    const title=temp?'Temporary Residence Adaptation · TRA':sha?'Special Home Adaptation · SHA':'Specially Adapted Housing · SAH'
    const history=a.uses==='unknown'||(Number(a.uses)>0&&a.uses!=='6'&&a.tra==='unknown')
    const hold=a.home==='unknown'?'Confirm ownership and whether this is temporary first.':
      !known(a)?a.home==='family'&&a.grant==='sah'?'SAH generally requires your ownership. Ask VA to review title before proceeding.':'Ask VA to confirm the qualifying grant first.':
      history?'Ask VA to verify the use count and TRA history. Dollars alone cannot show uses.':
      temp&&a.tra==='yes'?'A TRA grant can only be used once. Confirm any disputed use with VA.':
      !temp&&a.uses!=='6'&&a.project==='unknown'?'Confirm the project type with VA before estimating.':undefined
    const fields:Record<string,string>={}
    if(!temp&&Number(a.uses)>0&&a.uses!=='6')fields.charged='Prior dollars VA counts against this grant, after TRA adjustments'
    if(a.uses!=='6'){
      fields.cost=temp?cost:sha&&a.project==='adapted'?'VA-determined value of necessary adaptations':sha?cost:
        a.project==='build'?'Total construction and necessary land cost':a.project==='lot'?'Construction cost only':a.project==='adapted'?'Total suitable home and necessary land cost':cost
      if(!temp&&!sha){
        if(a.project==='remodel'||a.project==='lot')fields.basis=a.project==='lot'?'Original necessary land cost':basis
        if(['remodel','lot','adapted'].includes(a.project))fields.debt=a.project==='lot'?'Unpaid land balance (0 if paid off)':debt
      }
    }
    const steps=['Request VA Form 26-4555 and a grant review. Gather your VA decision, ownership records and an itemized project bid.',
      'Never claim the same HISA expense here. Ask a VA grant agent to verify property suitability, prior uses and counted dollars, including TRA and any changes of grant type. Wait for approval before work.']
    const sahWhy='Ask about SAH for certain severe service-connected mobility or vision losses, ALS or severe burns. You must own or plan to own the home.'
    const shaWhy='Ask about SHA for loss of both hands or their use, certain burns or breathing injuries. You or family must own or plan to own the home. SAH entitlement or past SAH assistance rules out SHA.'
    const primary={id,name:title,source:grants,fields,steps,hold,why:temp?'A temporary stay in a family-owned home requires SAH or SHA eligibility. TRA counts as one of six uses.':sha?shaWhy:sahWhy}
    if(temp||known(a)||a.grant==='sah')programs.push(primary)
    else{
      const alt={...primary,id:'H42',name:'Special Home Adaptation · SHA',why:shaWhy}
      if(a.home==='family')programs.push(alt)
      else if(a.condition==='hands')programs.push(alt,primary)
      else programs.push(primary,alt)
    }
    if(temp&&!known(a))primary.steps=['The family member owns this home. Ask VA to check the underlying disability criteria for SAH (certain severe mobility or vision loss, ALS or burns) or SHA (both hands, certain burns or breathing injuries).',...steps]
  }
  if(a.need==='entry'&&programs.length<3)programs.push(equipment)
  return programs
}

function calculate(p:Program,a:Answers,v:Record<string,number>){
  const hisaCase=p.id==='H46'
  const temp=p.id==='H43'
  const sha=a.grant==='sha'
  const lines:string[]=[]
  let cap:number, prior:number
  let project=v.cost
  if(hisaCase){
    cap=a.era==='legacy'&&a.upgrade!=='new'?(a.tier==='high'?410000:120000):(a.tier==='high'?680000:200000)
    prior=v.paid
    lines.push('HISA lifetime limit '+usd(cap)+' less prior use '+usd(prior)+'. This is before any advance, not a final payment.')
  }else{
    const uses=Number(a.uses)
    if(uses===6)return {amount:0,gap:null,lines:['No ordinary uses left. Ask VA about special circumstances.']}
    cap=temp?(sha?caps.tempSha:caps.tempSah):sha?caps.sha:caps.sah
    prior=temp||uses===0?0:v.charged
    lines.push((6-uses)+' of 6 grant uses remaining before this project.')
    lines.push(temp?'One-time TRA limit '+usd(cap)+' under '+a.grant.toUpperCase()+'.':a.grant.toUpperCase()+' limit '+usd(cap)+' less VA-counted dollars '+usd(prior)+'.')
    if(!temp&&!sha){
      if(v.debt>(a.project==='adapted'?v.cost:v.basis))return {hold:'The unpaid balance exceeds acquisition cost. Check these figures with VA.'}
      if(a.project==='build'){
        project=half(v.cost)
        lines.push('Half of construction and necessary land cost.')
      }else if(a.project==='lot'){
        project=Math.min(half(v.cost+v.basis),half(v.cost)+v.debt)
        lines.push('Land cost '+usd(v.basis)+', unpaid '+usd(v.debt)+'. Use the lower of half the combined cost or half the build plus unpaid land.')
      }else if(a.project==='adapted'){
        project=Math.min(half(v.cost),v.debt)
        lines.push('Use the lower of half the acquisition cost or the unpaid balance of '+usd(v.debt)+'.')
      }else{
        project=Math.max(v.cost,half(v.cost+Math.min(v.basis,2*v.debt)))
        lines.push('Original cost '+usd(v.basis)+', unpaid '+usd(v.debt)+'. Use the higher of remodeling cost or half that cost plus the lesser of half the acquisition cost or unpaid balance.')
      }
    }
  }
  if(v.cost<=0)return {hold:'Enter a positive project cost or adaptation value.'}
  if(prior>cap)return {hold:'Prior use exceeds this limit. Ask VA to reconcile your history.'}
  const remaining=cap-prior
  const amount=Math.min(remaining,project)
  lines.push('Available ceiling '+usd(remaining)+'. Project limit '+usd(project)+'. Use the lower amount.',
    p.fields.cost+' · '+usd(v.cost)+'. Gap is the minimum against this figure only. The actual gap may be larger.')
  if(!temp&&!sha&&!hisaCase)lines.push('A debt component may pay a lender. It is not extra cash for construction.')
  return {amount,gap:Math.max(0,v.cost-amount),lines}
}
