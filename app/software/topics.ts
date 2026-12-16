export const topics = {
  claims: { label: 'Claims', title: 'Where is the reimbursement?', description: 'Link a receipt, check for a reply and set a follow-up.' },
  medical: { label: 'Medical bills', title: 'Why do these amounts differ?', description: 'Compare a bill with the insurer’s explanation of benefits.' },
  property: { label: 'Property', title: 'Can I document what I own?', description: 'Check for missing proof and download a room inventory.' },
  household: { label: 'Household', title: 'Who is responsible this week?', description: 'Assign an appointment and see the family calendar change.' }
}
export type Topic = keyof typeof topics
