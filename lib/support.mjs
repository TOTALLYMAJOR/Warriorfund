// Non-numeric guidance is tied to the existing catalog and its agency links.
export const groups=[
  ["H02 H03 H06 H09 H11 H15 H16","Housing support","Ask which housing costs the local provider can cover and what you would pay."],
  ["H10 F12","Work and rehabilitation","Ask the coordinator how participation affects your pay and living costs."],
  ["H18 H20 H22 H32 M65 I21 W01 W10 W11 W12 W13 W14 W15 R20 R21 F03 F04 F13 F16 F17 F18 F19 F22 C06 C08 C09","Guidance or services","Ask what help is included and whether any expenses are covered separately."],
  ["H23 H25 H26 H27 F06 I31","Loan or financing","Compare the amount borrowed, fees, interest and repayment terms before signing."],
  ["H30 M10 M13 R15 C13 C16","Fee or debt relief","Ask which charges qualify and what balance would remain."],
  ["H33 H36","Mortgage payment help","Ask your servicer what you would still owe and when payments would be due."],
  ["H44 V03 V04 V11 F05","Project or equipment costs","Confirm eligible costs and required approvals before you spend."],
  ["H47 V06 V07 V09 S06 M34 M37 M41 M42","Equipment or supplies","Ask what can be provided, repaired or replaced before buying anything."],
  ["V05 M01 M06 M07 M08 M09 M15 M16 M17 M18 M19 M20 M21 M22 M33 M35 M43 M51 M52 M53 M54 M56 M57 M58 M59 M60 M61 M62 M71 M72 M73 M74 M75 M78 M79 M80 M82 M83 M84 M85 M86 M88 M89 M90 F07 F08 F09 F10 F11","Care or treatment","Check which services are covered and whether any costs fall to you."],
  ["S01 S04 S05 S07 S08 S09","Program participation","Confirm event fees, equipment and travel costs with the organizer."],
  ["M47 M50 F24","Transportation access","Ask about availability, trip limits and any costs you must cover."],
  ["M55","Care budget","Ask which services you can purchase through the approved care plan."],
  ["M32 M69 T01 T02 T03 T04 T05 T06 T07 T08 T09 T10","Health coverage","Check plan eligibility, premiums and your share of covered costs."],
  ["M81 M91 B10 B19 F26","Expense reimbursement","Check eligible expenses, proof of payment and filing limits before counting on reimbursement."],
  ["I12 I18 I23 I24 I25 I26 I30","Policy-specific value","Check the policy and ask the insurer for the current amount and any effect on later benefits."],
  ["D06 D08 D11 D12 D15 D20 D21 D28","Compensation varies","Ask VA which award, effective date and dependent rules determine payment."],
  ["P04 P05","Higher pension limit","Use the applicable higher annual limit instead of adding two pension amounts together."],
  ["P06 P07","Protected pension rules","Ask VA to review the existing award before comparing it with current pension tables."],
  ["P18 P23 P27 W24 F01 T16 T17 T18","Payment depends on the claim","Confirm the recipient, applicable dates and other payments with the agency."],
  ["B01 B11 B12 B13 B14 B15 B16 B17 F20 F25","Burial or memorial service","Ask what is provided and which private arrangements remain your responsibility."],
  ["B09 B18 F02","Burial cost assistance","Confirm the expense type, date of death and applicable limit before paying."],
  ["E02 E07 E12 E13 E16 E22 E24 E29","Education cost support","Check covered costs, school approval and remaining entitlement before enrolling."],
  ["W07","Education or training allowance","Confirm the training schedule, enrollment level and payment period."],
  ["E10 E25 E31","One-time payment or refund","Verify the qualifying event and the amount available before relying on it."],
  ["E15","Work-study pay","Check the approved hours and applicable hourly rate."],
  ["E26","Education entitlement","Ask how much eligibility can be restored and how to use it."],
  ["E30","Student debt relief","Check which outstanding loans qualify and when payments can stop."],
  ["W16 W17 W18 W19 W21 C01 C02 C03","Employment or application rights","Check what changes in the hiring, review or reinstatement process."],
  ["S02 W20 W22 W23 T11 T12 T13 T14 T15","Pay or allowance","Confirm the applicable rate, qualifying period and any offsets."],
  ["W26 W27 C11","Access or discount","Check what is discounted and which fees still apply."],
  ["R18","Management of existing benefits","Ask how the award will be managed and whether fees apply."],
  ["F14 F15 F21 F23","Proof of status","Use the document to establish access. Each underlying benefit has its own rules."],
  ["F27 F28 F29 F30","Tax help or relief","Check the relevant tax year and whether a return or amendment is needed."],
  ["C04","Time away from work","Confirm available hours and pay status with your employer before taking leave."],
  ["C05 C10","Service or earnings credit","Ask how the credit affects retirement calculations and whether a deposit is required."],
  ["C12 C14 C15 C17 C18","Agricultural assistance","Confirm the program year, eligible operation and applicable cost or payment limits."],
  ["C07","Unpaid leave protection","Ask your employer whether paid leave can run at the same time."]
]
const byFamily=new Map()
for(const [ids,label,note] of groups){
  for(const id of ids.split(' '))byFamily.set(id,{label,note})
}

export function support(id){
  return byFamily.get(id)
}
