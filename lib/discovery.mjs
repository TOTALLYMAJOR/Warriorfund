import {guides} from './needGuides.mjs'
import catalog from './benefitIndex.json' with {type:'json'}

export {guides,catalog}
export const entries=[
 ['housing','Home adaptations','Explore grants for changes to your home.','Housing','house ramp ramps wheelchair accessible living sah sha tra residence'],
 ['auto','Accessible vehicles','Check what to confirm before buying or adapting a vehicle.','Vehicles','car auto van equipment timing allowance truck driving wheelchair ramp ramps lift mobility'],
 ['insurance','Life insurance','Understand your VGLI coverage options after service.','Insurance','sgli premiums separation'],
 ['adaptive-sports','Adaptive sports','Explore training support for competitive athletes.','Health & family','rugby cycling basketball olympics stipend wheelchair paralympic'],
 ['purchase','Compare vehicle quotes','Compare two prices and see how much funding you may need.','Vehicles','car van auto buy purchase cost calculator budget cash accessible wheelchair afford'],
 ['care','Health care','Get ready to apply for VA health care.','Health & family','medical healthcare clinic treatment'],
 ['family','Caregiver support','Find resources for family members and caregivers.','Health & family','caregivers family help'],
 ['statement','Benefits statement','Separate amounts, estimates and services in a sample statement.','Planning','money income records report overview'],
 ['review','Review dates','Plan a follow-up without creating an official deadline.','Planning','calendar reminder future date review']
]

function route(id,source,title,summary,step,link,tool){
  return {id,source,title,summary,step,link,tool}
}

// Screening routes only. The short copy is reviewed separately from the source index.
const additional=[
  route('specialHome','H42','Special Home Adaptation','Some qualifying disabilities and a home owned by you or a family member may fit this grant.','Ask VA to compare the two housing grants before arranging work.','Compare VA housing grants','housing'),
  route('loan','H23','Buying a home','A VA-backed loan involves both service eligibility and a lender’s review.','Check which service or survivor route fits before choosing a lender.','Check home loan requirements'),
  route('voucher','H15','Housing vouchers with ongoing support','HUD-VASH pairs rental assistance with case management for eligible veterans experiencing homelessness.','Ask the local homeless services team about a referral and current openings.','Explore HUD-VASH'),
  route('mortgage','H32','Trouble making mortgage payments','Veterans and surviving spouses may be able to get guidance even when their loan is outside VA.','Contact the loan servicer now. Ask VA about a housing counselor before agreeing to a payment plan.','Get help with mortgage payments'),
  route('equipment','V03','Changes to an existing vehicle','Equipment and installation can have different approval requirements from a vehicle purchase.','Ask VA for a clinical assessment and written approval before ordering.','Check vehicle equipment guidance','auto'),
  route('lift','V04','Getting a wheelchair into a vehicle','Some enrolled veterans outside the auto grant program may still have options for lifts or tie-downs.','Ask VA Prosthetics about passenger access and a prescription.','Check lift and tie-down options','auto'),
  route('replacement','V02','Replacing a vehicle','A prior grant, disaster or elapsed time can affect another purchase. A date alone cannot establish eligibility.','Confirm your award history and replacement rules with VA before buying.','Check replacement guidance','auto'),
  route('travel','M44','Travel reimbursement','Travel pay may help with the cost of getting to approved care. Each visit has its own filing window.','Check the filing instructions now and keep your receipts.','Check travel pay and file a claim'),
  route('ride','M47','A ride to an appointment','Local VA transportation may be available for VA or approved community appointments.','Contact the facility transportation team before your visit.','Request a ride'),
  route('dental','M22','Dental care','Eligibility depends on your dental benefit class. Some classes cover only certain services.','Compare VA dental classes with your situation and check local availability.','Check dental care options'),
  route('prosthetics','V07','Prosthetics and equipment','Your care team can assess the device or repair you need.','Ask for a referral to your local Prosthetics service.','Find VA Prosthetics services'),
  route('dog','V11','Service dog support','VA may cover specific care or equipment for qualifying dogs. Other organizations provide the dog and training.','Ask your VA care team about assessment and accredited programs first.','Read the service dog guide (PDF)'),
  route('clothing','D07','Clothing allowance','Certain devices or prescribed skin treatments for a service-connected condition may damage clothing.','Check the current filing period and ask VA Prosthetics what documentation applies.','Check the clothing allowance'),
  route('transition','I04','Leaving service with life insurance','Applying for VGLI and applying without health evidence have different time limits.','Check your separation and coverage dates with the insurer now.','Check VGLI time limits','insurance'),
  route('valife','I10','Veterans Affairs Life Insurance','VA offers whole life coverage for some veterans with service-connected ratings. Full coverage has a waiting period.','Check the waiting period and what happens to any current policy before switching.','Review VALife coverage'),
  route('vmli','I14','Mortgage life insurance','This coverage helps protect the mortgage on a specially adapted home.','Ask VA about the housing grant, title, mortgage and age requirements.','Check VMLI requirements'),
  route('pension','P01','Veterans Pension','VA considers wartime service, household resources and age or disability criteria.','Check the service and financial requirements before applying.','Check pension requirements'),
  route('education','E01','Education and training','Your service history and prior elections affect your education options.','Check remaining entitlement before choosing a program or switching benefits.','Review the Post-9/11 GI Bill'),
  route('work','W01','Help preparing for work','Veteran Readiness and Employment can help with barriers related to a service-connected disability.','Ask a counselor about a work goal, training or independent living support.','Explore VR&E'),
  {...route('emergency','M08','Emergency care','If your life or health may be in danger in the US, call 911 or go to the nearest emergency department.','Get help right away. You don’t need VA approval first.','Read VA emergency care guidance'),phone:'911'},
  {...route('crisis','M15','Get help now','If you or someone else is in immediate danger in the US, call 911.','For the Veterans Crisis Line call 988 and press 1, or text 838255.','Find immediate support'),phone:'988'}
]
const choices=Object.values(guides).flatMap(g=>g.choices)
export const answers=Object.fromEntries([...choices,...additional].map(item=>[item.id,item]))
export const groupOf=id=>Object.keys(guides).find(key=>guides[key].choices.some(c=>c.id===id))

// Whole words, with common punctuated program names folded before matching.
function normalize(text){
  return text.toLowerCase().replace(/[’']/g,'').replace(/\./g,'').replace(/&/g,' and ')
    .replace(/[^a-z0-9]+/g,' ').trim()
}

// Explicit work leave is a separate federal result from respite at home.
export function workLeave(q){
  if(/\b(pcafc|caregiver application)\b/.test(q))return false
  if(/\b(fmla|caregiver leave(?! (me|us|them|him|her)\b)|family medical leave|leave to care for|time off (for caregiving|to care for))\b/.test(q))return true
  return /\b(leave from work|time off (from )?work)\b/.test(q)&&
    (q==='protect time off work'||/\b(caregiv\w*|care for|caring for|taking care of|looking after)\b/.test(q))
}
const intents=[
 ['crisis',/crisis|suicid\w*|988|838255|immediate danger|self harm\w*|(kill|hurt|harm)(ing)? (myself|yourself|themselves|himself|herself)|wants? to die|end it all|(end|ending|take|taking) (my|his|her|their) (own )?life(?! insurance)|(dont|do not) want to live/],
 ['crisis',/feel unsafe|(dont|do not|doesnt|does not) feel safe|(cant|cannot|can not|unable to) (stay|keep (myself|himself|herself|themselves)) safe/],
 ['emergency',/^911$|call 911|^emergency$|medical emergency|need (immediate )?emergency (care|help)|emergency care (now|right now)/],
 ['shelter',/evict(ion|ed|ing)|notice to (quit|vacate)|rent (is )?due (tonight|tomorrow)|homeless|homelessness|shelter|safe place|(housing|place|stay|sleep|somewhere) (for )?tonight|no roof over my head|without a place to stay|place to sleep|no (safe )?housing|no home|los(e|ing) (my |our |the )?(home|housing)/],
 ['shelter',/somewhere to sleep|where can (i|we) sleep/],
 ['shelter',/(nowhere|no place|(dont|do not|doesnt|does not) have (anywhere|a place)) to (sleep|stay|live|go)|sleeping outside tonight|(sleeping|living) in (my |our |a )?(car|van|truck)/],
 ['contested',/contested|competing claim/],
 ['board',/board (of veterans appeals )?(appeal )?(decision|denial|ruling)|after (a )?board appeal/],
 ['treatment',/(clinical|treatment) (appeal|decision|denial)|treatment (was |is |got )?(denied|refused|rejected)|(denied|refused|disagree with|appeal) (my |a |the )?(health care |medical )?treatment/],
 ['caregiverDecision',/(caregiver|pcafc) .*?(denied|decision|appeal|rejected|denial)|(appeal|denied|rejected) .*?(caregiver|pcafc)/],
 ['debt',/overpayment|overpaid|debt|owe (the )?va|pay (the )?va back/],
 ['bill',/medical bill|hospital bill|va bill|bill(ing statement)? from (the )?va|copays?|co pay|^question a bill$/],
 ['transition',/(insurance|vgli|sgli) (deadline|time limit)|leaving (the )?(military|service)|separating from service/],
 ['pendingClaim',/pending claim|claim (was |is )?still open|finish (a |an )?(open )?claim|continue (a |an )?(open )?claim|substitution/],
 ['appeal',/appeals?|denied|denial|disagree|rejected|accredited (help|representative)|vso/],
 ['notice',/letters?|decision|notice|deadlines?|time limit|mail from (the )?va|(received|got) a bill$/],
 ['dic',/dic|dependency and indemnity|survivors? compensation/],
 ['burialCosts',/(burial|funeral|cremation) (allowances?|expenses?|reimbursement|bills?|costs?|payments?)|(pay(ing)? for|cover|afford|money for) (a |the |my |an )?(veterans? )?(funeral|burial|cremation)/],
 ['burial',/burials?|cemetery|funeral|cremation/],
 ['survivorPension',/survivors? pension|widows? pension/],
 ['deathClaim',/death claim|life insurance claim|claim life insurance/],
 ['respite',/respite|need (a |some )?(break|rest|time off(?! (from )?work))|caregiver relief|take a break|break from (care|caregiving)|relief from care|cover care|caregiver burnout/],
 ['caregiverCoverage',/(caregiver|pcafc) (insurance|health coverage|coverage|champva)|champva for (a )?caregiver/],
 ['coverage',/champva|family (health )?(coverage|insurance)|coverage for (my |a )?(spouse|child)/],
 ['stipend',/pcafc|caregiver (stipend|pay|costs|benefits)|paid (as a caregiver|to care|for caregiving)|caregiving costs/],
 ['training',/caregiver (and (i )?need )?training|training for caregivers?|peer support|pgcss/],
 ['voucher',/hud vash|vash|rent(al)? voucher/],
 ['portable',/portable (wheelchair )?(ramp|lift)|removable ramp|ramp (i can move|that moves)|stair (glide|lift)/],
 ['shower',/hisa|showers?|bathroom|permanent (wheelchair )?ramp/],
 ['temporary',/tra|living with family|staying with (my )?family|temporary (residence|stay with family)|family members home/],
 ['specialHome',/sha|special home adaptation/],
 ['adaptation',/sah|specially adapted housing/],
 ['mortgage',/foreclosure|mortgage payments?|afford (my |the )?mortgage|behind on (my )?mortgage/],
 ['rent',/ssvf|rent|rental (help|assistance)|behind on rent/],
 ['survivor',/widow(er)?|survivors?|died|death|passed away|bereavement|after a loss|lost (my |a )?(wife|husband|spouse|parent|loved one)/],
 ['housing',/housing (help|support|options|assistance)|help (with |finding )?housing|need (a |some )?(place to live|housing)|somewhere to live/],
 ['family',/help (a |my )?(family member|veteran|husband|wife|parent)|caring for|taking care of|caregiving|caregivers? (help|support)|help for caregivers?/],
 ['loan',/home loans?|va loans?|buy (a |my )?(house|home)/],
 ['lift',/(van|car|vehicle|wheelchair) lift|lift for (a |my )?(van|car|vehicle)/],
 ['replacement',/(second|replacement|another) (car|auto|vehicle|van)/],
 ['equipment',/(adapt|modify|convert) (my |a |an )?(van|car|auto|vehicle)|adaptive equipment/],
 ['travel',/mileage|travel (pay|reimbursement)|reimbursement for travel/],
 ['ride',/rides?|transportation|transport|getting to (my )?(care|appointments?)/],
 ['dog',/(guide|service) dogs?/],['dental',/dental|dentist|teeth/],
 ['prosthetics',/prosthetics?|artificial limb/],['clothing',/clothing allowance/],
 ['valife',/valife/],['vmli',/vmli|mortgage life insurance/],
 ['pension',/pensions?/],['education',/gi bill|gibill|post 9 11/],
 ['work',/vr and e|vre|vocational rehabilitation/]
].map(([id,pattern])=>[id,new RegExp('\\b(?:'+pattern.source+')\\b')])

const categories={family:'Health & family',housing:'Housing',notice:'Planning',survivor:'Health & family'}
const byPrefix={H:'Housing',V:'Vehicles',M:'Health & family',I:'Insurance',P:'Planning',B:'Health & family',R:'Planning',D:'Planning',S:'Health & family',E:'Planning',W:'Planning'}
const ignore=new Set('a an i my the to for of do can how is in on me need help with want and save am get please va'.split(' '))
const words=text=>normalize(text).split(' ').filter(w=>w&&!ignore.has(w))
const includesAll=(text,tokens)=>tokens.length>0&&tokens.every(w=>text.includes(w))
const rows=entries.map(entry=>[...entry.slice(0,4),words(entry.join(' '))])
const names=Object.entries(catalog).map(([id,[title]])=>[id,words(title)])

/** @returns {{tools:string[], references:string[], filtered:boolean, answer?:typeof choices[number], group?:keyof typeof guides}} */
export function discover(input,category='All'){
  const q=normalize(input.slice(0,160))
  const tokens=words(q)
  const any=category==='All'
  const empty={tools:[],references:[],filtered:false}
  const id=intents.find(([,pattern])=>pattern.test(q))?.[0]
  if(['respite','caregiverDecision','appeal'].includes(id)&&workLeave(q))return empty
  if(id){
    const answer=answers[id],group=answer?groupOf(id):id
    const topic=categories[group]??byPrefix[answer?.source[0]]
    const urgent=['notice','survivor'].includes(group)||['crisis','emergency','shelter','transition','mortgage','rent'].includes(id)
    if(!any&&category!==topic&&!urgent)return {...empty,filtered:true}
    return {...empty,answer,group:answer?undefined:group}
  }
  const matches=rows.filter(([,,,,terms])=>!input.trim()||includesAll(terms,tokens))
  if(matches.length){
    const tools=matches.filter(row=>any||row[3]===category).map(row=>row[0])
    return {...empty,tools,filtered:!tools.length}
  }
  const refs=names.filter(([key,terms])=>q===key.toLowerCase()||includesAll(terms,tokens))
  const references=refs.filter(([key])=>any||byPrefix[key[0]]===category).slice(0,4).map(([key])=>key)
  return {...empty,references,filtered:!!refs.length&&!references.length}
}
