const vehicle = 'https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/'
const housing = 'https://www.va.gov/housing-assistance/disability-housing-grants/'
const sport = 'https://department.va.gov/veteran-sports/training-allowance/'
const care = 'https://www.va.gov/health-care/how-to-apply/'

export const topics = {
  purchase: ['How much would I need for an accessible vehicle?', 'Compare the cost of two quotes after cash and confirmed assistance.', 'Vehicle purchases and equipment', vehicle],
  housing: ['Which home adaptation grant should I ask about?', 'Prepare a housing checklist based on where you plan to live.', 'Disability housing grants', housing],
  auto: ['When should I ask about vehicle assistance?', 'Check what to confirm before buying a vehicle or arranging modifications.', 'Vehicle purchases and equipment', vehicle],
  insurance: ['What should I check about life insurance?', 'Plan a conversation about Veterans’ Group Life Insurance (VGLI).', 'VGLI eligibility and existing coverage', 'https://www.va.gov/life-insurance/options-eligibility/vgli/'],
  'adaptive-sports': ['Can I get support for adaptive sports?', 'Check what to document before asking about the monthly training allowance.', 'Monthly training allowance', sport],
  care: ['How do I start with VA health care?', 'Make a preparation list and find the official application.', 'Applying for VA health care', care],
  family: ['Where can I find caregiver support?', 'Compare general resources with the steps for requesting additional assistance.', 'Caregiver Support Program', 'https://caregiver.va.gov/'],
  statement: ['What can I count on in my plan?', 'Keep documented amounts, possible assistance and services separate.', 'Vehicle purchases and equipment', vehicle],
  review: ['When should I follow up?', 'Set a personal review date for a benefits question. Check official deadlines separately.', 'Applying for VA health care', care],
}

export type Slug = keyof typeof topics
export function isSlug(value: string): value is Slug {
  return Object.prototype.hasOwnProperty.call(topics, value)
}

type Checklist = {
  label: string
  choices: [string,string][]
  checks: [string,string][]
  hold: string
}
export const guides: Record<Exclude<Slug, 'purchase' | 'statement' | 'review'>, Checklist> = {
  housing: {
    label: 'Which home are you adapting?',
    choices: [
      ['My long-term home', 'Ask VA to compare Specially Adapted Housing (SAH) and Special Home Adaptation (SHA). Confirm ownership and the proposed changes.'],
      ['A family member’s home temporarily', 'Ask about Temporary Residence Adaptation (TRA) and how it relates to SAH or SHA. Request a separate review of temporary housing history.'],
      ['I’m unsure', 'Describe who owns the home and how long you expect to stay. Ask VA which housing program applies.'],
    ],
    checks: [
      ['I have the number of prior grant uses', 'Request a history of grant uses, including temporary adaptations.'],
      ['I have prior award amounts and dates', 'Request the amount and fiscal year for each award.'],
      ['I know how TRA was counted', 'Confirm the effect of TRA on dollars and on uses separately.'],
    ],
    hold: 'Remaining funds require a verified VA history. A prior dollar amount cannot establish the number of uses left.',
  },
  auto: {
    label: 'What are you planning?',
    choices: [
      ['Vehicle purchase', 'Ask about the vehicle allowance and confirm how the seller will submit an itemized invoice.'],
      ['Adaptive equipment', 'Ask which modifications and installation costs VA can authorize separately from the vehicle price.'],
    ],
    checks: [
      ['I confirmed prior awards and dates with VA', 'Ask VA to verify prior award history and any exceptions before relying on a date.'],
      ['I have written approval for this purchase', 'File the claim and obtain VA approval before buying.'],
      ['The seller itemized the costs', 'Request a breakdown of the vehicle, equipment, installation, taxes and fees.'],
    ],
    hold: 'VA must confirm timing and eligibility. A previous purchase date alone cannot establish the next award.',
  },
  insurance: {
    label: 'Which coverage do you want to review?',
    choices: [
      ['Transition from service', 'Ask about moving from Servicemembers’ Group Life Insurance (SGLI) to VGLI. Check the application window and health evidence period separately.'],
      ['Existing VGLI policy', 'Check your current coverage, beneficiary information and payment notices directly with your insurer.'],
    ],
    checks: [
      ['I have my service status and dates', 'Confirm the type and date of your service transition.'],
      ['I have proof of coverage', 'Locate your coverage record and the amount shown on it.'],
      ['I checked the latest notice', 'Check for temporary changes and confirm the next action with the insurer.'],
    ],
    hold: 'Exact deadlines and premiums require current policy information. Use the official guide for time-sensitive decisions.',
  },
  'adaptive-sports': {
    label: 'What kind of participation are you checking?',
    choices: [
      ['Paralympic training', 'Ask which training standards and competitions apply to the sport, including wheelchair rugby.'],
      ['Olympic team participation', 'Ask who can verify team selection and the competition schedule.'],
      ['Recreation or an invitation', 'Ask the program coordinator whether this activity is on a recognized training pathway. An invitation alone cannot confirm an allowance.'],
    ],
    checks: [
      ['I know the training month and year', 'Identify each month under review and check the rules in effect then.'],
      ['I have a training and competition plan', 'Ask the coach for the plan and reporting schedule.'],
      ['The program certified the period', 'Confirm certification with the program for the specific month.'],
    ],
    hold: 'Past periods and payment amounts require a separate program review. Participation does not guarantee payment.',
  },
  care: {
    label: 'Where would you like to start?',
    choices: [
      ['Prepare my documents', 'Use the VA preparation guide to identify which service and insurance information you need. Keep the documents with you.'],
      ['Find the application', 'Open the official VA link below to start the health benefits application or compare phone, mail and in-person options.'],
    ],
    checks: [
      ['I reviewed the eligibility guidance', 'Read the eligibility guidance linked from the VA application page.'],
      ['I know where my service records are', 'Locate the service history requested by VA.'],
      ['I checked insurance information', 'Gather applicable insurance details for the official application.'],
    ],
    hold: 'Only VA can confirm enrollment. Enter personal details only through the official application process.',
  },
  family: {
    label: 'What would help most?',
    choices: [
      ['Training and general support', 'Ask about the Program of General Caregiver Support Services for education, skills training and peer support.'],
      ['Comprehensive assistance', 'Ask the local team about a separate application and assessment for the Program of Comprehensive Assistance for Family Caregivers.'],
    ],
    checks: [
      ['I identified the support we need', 'List the tasks where you need help and the times you are available.'],
      ['I located our caregiver support team', 'Find your local team through VA or call the Caregiver Support Line at 855-260-3274.'],
      ['I confirmed the next step', 'Ask which documents and follow-up steps apply to your situation.'],
    ],
    hold: 'The caregiver support team can explain program requirements and confirm available services.',
  },
}
