// Public figures only. No answers, estimates or eligibility decisions in this registry.
// Housing limits are integer cents shared with the project calculator.
export const caps={sah:13304200,sha:2665400,tempSah:5358500,tempSha:956800}
export const hisaLimits={modern:{high:680000,low:200000},legacy:{high:410000,low:120000}}
export const vehicleCap=2790890
export const fiscal={from:'2026-10-01',through:'2027-09-30'}
const va='https://www.va.gov/'
const grants=va+'housing-assistance/disability-housing-grants/'
const special=va+'disability/compensation-rates/special-benefit-allowance-rates/'
const life=va+'life-insurance/options-eligibility/'
const hisa='https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-3105.pdf'
const money=cents=>'$'+(cents/100).toLocaleString('en-US',{minimumFractionDigits:cents%100?2:0})
const checked={from:'2026-12-17',through:'2027-03-16',date:'Checked Dec 2026'}
const annual={...fiscal,date:'FY 2027'}
const survivor=va+'family-and-caregiver-benefits/survivor-compensation/'
const pension='VA subtracts countable income from the applicable annual pension limit. Household circumstances can change that limit.'
const variable=(label,note,source)=>({from:'2026-12-01',through:'2027-11-30',date:'Dec 2026 – Nov 2027',label,note,source,variable:true})
const record=(label,note,source,window=checked)=>({label,note,source,...window})
const rows=new Map([
  ['D15',variable('Special monthly pay varies by VA level','SMC-S for a Veteran alone is $4,567.24 per month. Confirm the letter and dependent status on your award.',va+'disability/compensation-rates/special-monthly-compensation-rates/')],
  ['T11',record('High-36 · 2.5% or 2% per credited year','Legacy High-36 uses 2.5%. Blended Retirement uses 2%. Both use average monthly basic pay for the highest 36 months.','https://comptroller.war.gov/Portals/45/documents/fmr/current/07b/07b_03.pdf#page=15')],
  ['T12',record('Reserve retired pay · Points and pay base','VA disability pay is separate. Divide approved retirement points by 360 for equivalent years before applying the military retirement multiplier.','https://comptroller.war.gov/Portals/45/documents/fmr/current/07b/07b_03.pdf#page=39')],
  ['B09',record('Up to $1,032 · Eligible plot costs for deaths from Oct 2026','Earlier dates have other limits. Confirm cemetery and plot eligibility separately.',va+'burials-memorials/veterans-burial-allowance/',annual)],
  ['E03',record('$2,601/month · Full-time college, 3-year rate','Requires at least three continuous years of active duty for this schedule. Shorter service, enrollment and supplements can change the rate.',va+'education/benefit-rates/montgomery-active-duty-rates/',annual)],
  ['E04',record('$508/month · Full-time college rate','For a full month of enrollment. Payment depends on attendance and training type.',va+'education/benefit-rates/montgomery-selected-reserve-rates/',annual)],
  ['E06',record('$1,621/month · Full-time college rate','Chapter 35 rate for a full month. Part-time and other training rates differ.',va+'education/benefit-rates/chapter-35-rates/',annual)],
  ['E08',record('Up to $30,000 or 9 months · STEM scholarship','The first limit reached ends the extension.',va+'education/other-va-education-benefits/stem-scholarship/')],
  ['E14',record('Up to $100/month · Tutoring','Limited to actual tutoring cost and $1,200 over a lifetime.',va+'education/about-gi-bill-benefits/how-to-use-benefits/tutor-assistance/')],
  ['B07',record('Up to $2,000 · Service-connected death from Sept 11, 2001','For other eligible deaths from October 2026, the burial limit is $1,032. Earlier dates have different limits.',va+'burials-memorials/veterans-burial-allowance/',annual)],
  ['P08',record('$5,988/month · Medal of Honor recipient rate','This figure is for recipients. Verify surviving spouse entitlement and amount with VA.',special,{from:'2026-12-01',through:'2027-11-30',date:'Effective Dec 2026'})],
  ['M66',{...variable('Primary caregiver stipend varies by location and care level','VA uses 62.5% or 100% of the monthly GS-4 step 1 rate for the Veteran’s locality. Only the designated primary caregiver receives this stipend.','https://www.caregiver.va.gov/support/PCAFC-Stipend.asp'),from:'2026-12-17',through:'2026-12-31',date:'2026 locality pay'}],
  ['D01',variable('Monthly pay varies by disability rating','Basic rates without dependents range from $186.92 at 10% to $4,080.37 at 100%. Dependents can affect rates from 30%.',va+'disability/compensation-rates/veteran-rates/')],
  ['P01',variable('Pension varies by income and household','Standard annual limit with no dependents · $18,069. '+pension,va+'pension/veterans-pension-rates/')],
  ['P02',variable('Survivor pension varies by income and household','Standard annual limit for a spouse without dependents · $12,121. '+pension,survivor+'survivors-pension/rates/')],
  ['P12',variable('Monthly benefits vary by survivor','Spouse base rate · $1,760.53/month for deaths from January 1, 1993. Earlier deaths, child and parent claims use other schedules.',survivor+'dependency-indemnity-compensation/survivor-rates/')],
  ['H41',record('Up to '+money(caps.sah)+' · SAH grant maximum','Total across uses. Prior assistance and eligible costs can reduce the amount.',grants,annual)],
  ['H42',record('Up to '+money(caps.sha)+' · SHA grant maximum','Total across uses. Prior assistance and eligible costs can reduce the amount.',grants,annual)],
  ['H43',record('TRA maximum · '+money(caps.tempSah)+' under SAH or '+money(caps.tempSha)+' under SHA','Only one route applies. VA must confirm the underlying grant.',grants,annual)],
  ['H46',record('HISA lifetime maximum · Up to '+money(hisaLimits.modern.high)+' depending on tier and date','For first applications from May 5, 2010, the standard limit is '+money(hisaLimits.modern.low)+'. Earlier limits can be lower. Prior use counts.',hisa)],
  ['V01',record('Up to '+money(vehicleCap)+' · Vehicle allowance maximum','VA pays the seller. Separate rules apply to adaptive equipment.',special,annual)],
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

// Family-level examples can mislead on child, parent or legacy routes.
export function applies(id,route){
  if(!route||route===id)return true
  if(id==='M44'||id==='E03'||route==='D19'||route==='E09')return false
  if(id==='M66')return route==='M67'
  if(id==='P12'||id==='P02')return false
  if(id==='P01')return route==='P10'
  return true
}

export function checkRates(id){
  return rows.has(id)
}

/** @param {string} id @param {string} day @param {Record<string,string>} a */
export function published(id,day,a={}){
  const row=rows.get(id)
  if(!row||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<row.from||day>row.through)return
  let label=row.label
  if(id==='B07'&&a.route==='B08')label='Up to $1,032 · Eligible non-service-connected death from Oct 2026'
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
  return {...row,kind:row.variable?'Published rates · '+row.date:'Published program figure',text:row.variable?label:label+' · '+row.date}
}
