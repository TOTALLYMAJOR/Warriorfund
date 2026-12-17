// Public figures only. No answers, estimates or eligibility decisions in this registry.
// Housing limits are integer cents shared with the project calculator.
export const caps={sah:13304200,sha:2665400,tempSah:5358500,tempSha:956800}
export const hisaLimits={modern:{high:680000,low:200000},legacy:{high:410000,low:120000}}
export const fiscal={from:'2026-10-01',through:'2027-09-30'}
const va='https://www.va.gov/'
const grants=va+'housing-assistance/disability-housing-grants/'
const special=va+'disability/compensation-rates/special-benefit-allowance-rates/'
const life=va+'life-insurance/options-eligibility/'
const hisa='https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-3105.pdf'
const money=cents=>'$'+(cents/100).toLocaleString('en-US')
const checked={from:'2026-12-17',through:'2027-03-16',date:'Checked Dec 2026'}
const annual={...fiscal,date:'FY 2027'}
const survivor=va+'family-and-caregiver-benefits/survivor-compensation/'
const pension='VA subtracts countable income from the applicable annual pension limit. Household circumstances can change that limit.'
const variable=(label,note,source)=>({...checked,label,note,source,variable:true})
const record=(label,note,source,window=checked)=>({label,note,source,...window})
const rows=new Map([
  ['M66',variable('Primary caregiver stipend varies by location and care level','VA uses the Veteran’s locality and assessed needs. Other caregivers may receive services without a stipend.','https://www.caregiver.va.gov/support/PCAFC-Stipend.asp')],
  ['D01',variable('Monthly pay varies by disability rating','Dependents can affect compensation at ratings of 30% or higher.',va+'disability/compensation-rates/veteran-rates/')],
  ['P01',variable('Pension varies by income and household',pension,va+'pension/veterans-pension-rates/')],
  ['P02',variable('Survivor pension varies by income and household',pension,survivor+'survivors-pension/rates/')],
  ['P12',variable('Monthly benefits vary by survivor','Ask VA which schedule applies to your relationship and family circumstances.',survivor+'dependency-indemnity-compensation/survivor-rates/')],
  ['H41',record('Up to '+money(caps.sah)+' · SAH grant maximum','Total across uses. Prior assistance and eligible costs can reduce the amount.',grants,annual)],
  ['H42',record('Up to '+money(caps.sha)+' · SHA grant maximum','Total across uses. Prior assistance and eligible costs can reduce the amount.',grants,annual)],
  ['H43',record('TRA maximum · '+money(caps.tempSah)+' under SAH or '+money(caps.tempSha)+' under SHA','Only one route applies. VA must confirm the underlying grant.',grants,annual)],
  ['H46',record('HISA lifetime maximum · Up to '+money(hisaLimits.modern.high)+' depending on tier and date','For first applications from May 5, 2010, the standard limit is '+money(hisaLimits.modern.low)+'. Earlier limits can be lower. Prior use counts.',hisa)],
  ['V01',record('Up to $27,908.90 · Vehicle allowance maximum','VA pays the seller. Separate rules apply to adaptive equipment.',special,annual)],
  ['D07',record('$1,091.10 · 2027 clothing allowance rate','VA determines whether payment is one-time or recurring.',special,{from:'2026-12-01',through:'2027-11-30',date:'Effective Dec 2026'})],
  ['M44',record('41.5¢ per approved mile · Mileage rate','Deductibles may apply. Other transportation expenses follow separate rules.',va+'resources/reimbursed-va-travel-expenses-and-mileage-rate/')],
  ['E01',record('Up to $30,908.34 · Private college tuition and fees','Annual cap at the full benefit level. Your percentage and school type matter. Public schools have different rules.',va+'education/benefit-rates/post-9-11-gi-bill-rates/',{from:'2026-08-01',through:'2027-07-31',date:'Aug 2026 – Jul 2027'})],
  ['I01',record('Up to $500,000 · Life coverage','This is the policy limit. Actual coverage depends on your election.',life+'sgli/')],
  ['I02',record('Up to $100,000 · Spouse life coverage','Limited by the service member’s coverage. Dependent child coverage is separate.',life+'fsgli/')],
  ['I04',record('Up to $500,000 · Life coverage','Initial coverage depends on your SGLI amount at separation.',life+'vgli/')],
  ['I10',record('Up to $40,000 · Life coverage','Full coverage starts after the two-year waiting period.',life+'valife/')],
  ['I14',record('Up to $200,000 · Mortgage life coverage','Limited by outstanding mortgage debt. Paid to the lender.',life+'vmli/')],
  ['I15',record('$25,000 to $100,000 · Injury benefit range','Payment depends on the qualifying loss.',life+'tsgli/')]
])

/** @param {string} id @param {string} day @param {Record<string,string>} a */
export function published(id,day,a={}){
  const row=rows.get(id)
  if(!row||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<row.from||day>row.through)return
  let label=row.label
  if(id==='H43'&&(a.grant==='sah'||a.grant==='sha')){
    label='Up to '+money(a.grant==='sah'?caps.tempSah:caps.tempSha)+' · TRA maximum under '+a.grant.toUpperCase()
  }
  if(id==='H46'){
    const modern=a.era==='modern'||(a.era==='legacy'&&a.upgrade==='new')
    const legacy=a.era==='legacy'&&(a.tier==='low'||a.upgrade==='old')
    if((modern||legacy)&&(a.tier==='low'||a.tier==='high')){
      label=money(hisaLimits[modern?'modern':'legacy'][a.tier])+' · HISA lifetime maximum for this tier and date'
    }
  }
  return {...row,kind:row.variable?'What affects the amount':'Published program figure',text:row.variable?label:label+' · '+row.date}
}
