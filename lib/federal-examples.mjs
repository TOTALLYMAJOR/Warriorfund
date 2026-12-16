// Illustrations of questions for an agency. Each one points into the existing
// review. A question is neither an additional family nor a new eligibility rule.
export const examples=[
  {
    id:'care-at-home',programs:['M66','M57','M65','C07','M55'],
    label:'I care for someone and need time to work',
    match:/\b(care for someone|caregiv\w*|caring for|taking care of)\b.*\b(work|working|job)\b/,
    title:'A break from care or help paying for it?',
    note:'Respite offers a break. General caregiver support offers training. Veteran-Directed Care lets the veteran manage a care budget where available. A caregiver stipend has a separate application and assessment.',
    step:'Ask the VA caregiver team about respite while you explore a joint application for comprehensive support.',
    url:'https://www.va.gov/family-and-caregiver-benefits/health-and-disability/comprehensive-assistance-for-family-caregivers/'
  },{
    id:'evaluation',programs:['M01'],
    label:'How do I request a catastrophic disability evaluation?',
    match:/\b(catastrophic(?:ally)? disab\w*|10 ?0383)\b/,
    title:'Request a VA health care evaluation',
    note:'You can ask for an evaluation before enrolling. VA considers medical records or a no-cost exam. Enrollment and disability compensation have separate rules.',
    step:'Contact the enrollment coordinator at your nearest VA medical center. Ask about the evaluation and VA Form 10-0383.',
    url:'https://www.va.gov/resources/what-does-it-mean-to-be-a-catastrophically-disabled-veteran/'
  },{
    id:'housing-history',programs:['H43','H41','H42'],
    label:'Did a temporary home grant use up my housing benefit?',
    match:/\b(tra history|tra balance|temporary home grant|previous tra|prior tra|tra reconciliation)\b/,
    title:'Check dollars and grant uses separately',
    note:'Temporary Residence Adaptation can count toward the shared number of uses. How it affects prior dollars depends on the history. Dates around August 6, 2013 need particular care.',
    step:'Before any work, ask VA for each housing grant’s approval date, amount and use count. Have VA reconcile temporary assistance separately.',
    url:'https://uscode.house.gov/us/usc/t38/s2102/'
  },{
    id:'additional-housing',programs:['H41','H42'],
    label:'Could I get additional housing assistance in 2030?',
    match:/\b(additional housing assistance|additional adapted housing|2102 f|housing.{0,20}2030|2030.{0,20}housing)\b/,
    title:'A future provision for adapted housing',
    note:'The law sets October 1, 2030 as the start of this provision. More than ten years since the last Chapter 21 assistance is one condition. The start date alone cannot establish when you can apply.',
    step:'Ask a VA adapted housing specialist which previous grants count and what other conditions apply. Check again before making any plans.',
    url:'https://uscode.house.gov/us/usc/119-120/t38/s2102/'
  },{
    id:'insurance',programs:['I04'],
    label:'Can I increase my VGLI coverage?',
    match:/\b(vgli.{0,24}(?:increas\w*|anniversary|buy up)|increas\w*.{0,20}vgli)\b/,
    title:'Check your actual policy anniversary',
    note:'VA describes opportunities to increase coverage at five-year intervals while under age 60. Coverage limits and your policy status matter.',
    step:'Ask the insurer to confirm your VGLI anniversary, election window, current coverage and the premium for any increase.',
    url:'https://benefits.va.gov/INSURANCE/vgli-increase-faqs.asp'
  },{
    id:'athlete',programs:['S02'],
    label:'I was invited to wheelchair rugby selection camp',
    match:/\b(wheelchair rugby|athlete stipend|paralympic invitation|training allowance)\b/,
    title:'What kind of invitation did you receive?',
    note:'A wheelchair rugby selection camp invitation may merit review under the Paralympic standards. Club participation alone does not establish an award. Olympic competition follows different rules.',
    step:'Ask VA’s training allowance team to check the invitation, current sport standard, qualifying month and reporting requirements.',
    url:'https://department.va.gov/veteran-sports/training-allowance/'
  }
]

export const exampleFor=query=>examples.find(item=>item.match.test(
  query.slice(0,160).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
))
