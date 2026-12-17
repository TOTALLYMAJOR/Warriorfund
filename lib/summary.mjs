// Exactly one dated, user-chosen result per family. Never add across rows.
export const categories=[
  ['Recurring income','D01 D15 P01 P02 P12 M66 T11 T12 E03 E04 E06'],
  ['One-time grants','H41 H42 H43 H46 V01'],
  ['Reimbursements','M44 B07 B09 V03'],
  ['Cost savings','E01']
]
const ids=new Set(categories.flatMap(([,members])=>members.split(' ')))
export function saveEstimate(rows,id,cents,day){
  if(!ids.has(id)||!Number.isSafeInteger(cents)||cents<0||!/^\d{4}-\d{2}-\d{2}$/.test(day))return rows
  const stamp=new Date(day+'T00:00:00Z')
  if(!Number.isFinite(stamp.getTime())||stamp.toISOString().slice(0,10)!==day||rows.some(r=>r.day>day))return rows
  return [...rows.filter(r=>r.id!==id&&r.day===day),{id,cents,day}]
}

export function overlap(rows){
  const saved=new Set(rows.map(r=>r.id))
  const count=group=>group.split(' ').filter(id=>saved.has(id)).length
  const notes=[]
  if(count('V01 V03')===2)notes.push('Keep equipment and installation out of the vehicle price. Check the itemized invoice for duplicate charges.')
  if(count('D01 D15')===2)notes.push('Special monthly compensation already includes the basic payment. Compare these two rates.')
  if(count('D01 D15')&&saved.has('P01'))notes.push('VA pays either disability compensation or Veterans Pension for the same period, whichever is higher.')
  if(count('P02 P12')===2)notes.push('For the same survivor, VA pays the higher of DIC and Survivors Pension.')
  if(count('T11 T12')===2)notes.push('Compare the two retirement paths. Ask your pay office which service credit applies.')
  if(count('T11 T12')&&count('D01 D15'))notes.push('Military retired pay may be reduced by VA compensation. Ask your pay office about concurrent receipt.')
  if(count('T11 T12')&&count('P01 P02'))notes.push('Check whether retired pay was included in countable pension income.')
  if(count('E01 E03 E04 E06')>1)notes.push('Check which education program covers each enrollment period. Tuition paid to a school is separate from student income.')
  if(count('H41 H42 H43 H46')>1)notes.push('Compare housing options. Never assign the same project cost to two grants.')
  if(count('B07 B09')===2)notes.push('Confirm separate plot eligibility. A service-connected burial payment generally excludes private plot reimbursement for the same death.')
  if((saved.has('P02')&&count('B07 B09'))||(count('P01 P02')&&count('V01 V03 M44 E01 H41 H42 H43 H46')))notes.push('If you deducted expenses for pension purposes, recheck countable income when a benefit covers those costs.')
  return notes
}
export const labels={
  V01:['Automobile allowance','Paid to seller · one vehicle'],
  V03:['Adaptive equipment','One item · reimbursement or provider payment'],
  D01:['Disability compensation','Veteran · monthly'],
  D15:['Special monthly compensation','Veteran · monthly base'],
  P01:['Veterans Pension','Veteran · monthly'],
  P02:['Survivors Pension','Surviving spouse · monthly'],
  P12:['Survivor DIC','Surviving spouse · monthly'],
  M66:['Caregiver stipend','Primary caregiver · monthly'],
  T11:['Active-duty retirement','Retiree · gross monthly'],
  T12:['Reserve retirement','Retiree · gross monthly'],
  E03:['Montgomery GI Bill · Active Duty','Student · full month of enrollment'],
  E04:['Montgomery GI Bill · Selected Reserve','Student · full month of enrollment'],
  E06:['Dependents’ education assistance','Student · full month of enrollment'],
  H41:['Specially Adapted Housing','SAH · project upper limit'],
  H42:['Special Home Adaptation','SHA · project upper limit'],
  H43:['Temporary Residence Adaptation','TRA · project upper limit'],
  H46:['Home improvements','HISA · project upper limit'],
  M44:['Medical travel','Veteran · one vehicle trip'],
  B07:['Burial expenses','Claimant · one burial limit'],
  B09:['Private plot','Claimant · one plot limit'],
  E01:['Post-9/11 GI Bill tuition','Paid to the school · one term']
}
